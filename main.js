// main.js
const { app, BrowserWindow, Tray, Menu, nativeImage, shell, net } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const { startServer } = require('./server/index');
const { collectDue } = require('./server/bells');
const { expireVacation } = require('./server/vacation');
const { createUpdater } = require('./server/updater');
const { createElectronTransport } = require('./server/transport-electron');

// Масштаб інтерфейсу: 0.82 = на 18% менше, ніж у v1.5. Це зум вікна Chromium:
// текст і лінії перемальовуються чітко, а не розтягуються як картинка.
const UI_ZOOM = 0.82;

// Додаток ховається в трей при закритті вікна (нижче) — тому цілком
// реально, що хтось клікне на ярлик ще раз, поки попередній запуск і
// далі працює у фоні. Без цього блокування другий запуск намагався б
// підняти ще один локальний сервер на тому самому порту й падав з
// "EADDRINUSE: address already in use". Тепер другий запуск просто
// показує вже наявне вікно й одразу закривається сам.
// Дані (розклад, звуки) завжди лежать у %APPDATA%\eduring-desktop, як і в
// попередніх версіях, незалежно від назви продукту в збірці інсталятора.
app.setPath('userData', path.join(app.getPath('appData'), 'eduring-desktop'));

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  // Надійний спосіб дозволити Audio.play() без попереднього кліку —
  // саме тільки webPreferences.autoplayPolicy (нижче) на практиці не
  // завжди спрацьовує (підтверджено кількома незалежними звітами
  // розробників Electron-застосунків), тому дублюємо командним
  // перемикачем самого Chromium. МАЄ виконатись ДО app.whenReady().
  app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

  const PORT = 47533; // довільний, малоймовірний конфлікт
  let mainWindow = null;
  let tray = null;
  let httpServer = null;
  let dbHandle = null;
  let updater = null;

  function createWindow() {
    mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      minWidth: 900,
      minHeight: 600,
      icon: path.join(__dirname, 'build-resources', 'icon.png'),
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        preload: path.join(__dirname, 'preload.js'),
        // Додаток працює пасивно на екрані без постійної взаємодії
        // користувача (саме його призначення) — за замовчуванням Chromium
        // блокує Audio.play() без нещодавнього кліку/натискання клавіші
        // (політика автовідтворення), через що звук дзвоників і тривоги
        // міг тихо не спрацьовувати. Тут ми повністю контролюємо власне
        // вікно Electron, тож безпечно вимикаємо цю вимогу.
        autoplayPolicy: 'no-user-gesture-required',
        // Додатковий рівень захисту (сам по собі ненадійний для ЗГОРНУТИХ
        // вікон — підтверджено офіційним багрепортом Electron #20974,
        // тому справжній підрахунок часу дзвоників тепер узагалі не тут,
        // а в планувальнику нижче, у головному процесі).
        backgroundThrottling: false,
        zoomFactor: UI_ZOOM,
      },
    });
    mainWindow.webContents.setVisualZoomLevelLimits(1, 1).catch(() => {});
    mainWindow.webContents.on('did-finish-load', () => mainWindow.webContents.setZoomFactor(UI_ZOOM));

    // Посилання назовні (https) відкриваються в браузері за замовчуванням,
    // а не у вікні програми. Саме вікно ніколи не йде на чужі адреси.
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https:\/\//i.test(url)) shell.openExternal(url);
      return { action: 'deny' };
    });
    mainWindow.webContents.on('will-navigate', (e, url) => {
      if (!url.startsWith(`http://127.0.0.1:${PORT}/`)) e.preventDefault();
    });

    mainWindow.loadURL(`http://127.0.0.1:${PORT}/`);

    mainWindow.on('close', (e) => {
      // Закриття вікна ховає в трей, а не закриває додаток — щоб дзвоники
      // й далі працювали, поки школа працює.
      if (!app.isQuitting) {
        e.preventDefault();
        mainWindow.hide();
      }
    });
  }

  function createTray() {
    const iconPath = path.join(__dirname, 'build-resources', 'icon.png');
    tray = new Tray(nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 }));
    tray.setToolTip('EduRing — дзвоники школи');
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'Відкрити EduRing', click: () => mainWindow.show() },
      { type: 'separator' },
      { label: 'Вийти', click: () => { app.isQuitting = true; app.quit(); } },
    ]));
    tray.on('double-click', () => mainWindow.show());
  }

  // ─── Планувальник дзвоників — у ГОЛОВНОМУ процесі Electron ──────────
  // Це звичайний Node.js-процес, не сторінка в браузері — Chromium його
  // НІЯК не притримує, незалежно від того, згорнуте вікно чи ні (на
  // відміну від таймерів усередині самого React-вікна, де це підтверджена,
  // задокументована проблема саме для згорнутих вікон). Вікно лише отримує
  // готову команду "зіграй цей звук" через IPC, саме нічого не рахує.
  const fired = new Set();
  let firedForDay = null;


  function sendPlaySound(soundId, priority) {
    if (!soundId || !mainWindow || !dbHandle) return;
    const sound = dbHandle.state.sounds.find(s => s.id === soundId);
    if (!sound) return;
    mainWindow.webContents.send('eduring-play-sound', `/api/eduring/sounds/${sound.id}/file`, priority || 1);
  }

  function checkSchedule() {
    if (!dbHandle) return;
    const { state } = dbHandle;

    const now = new Date();
    const dayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (firedForDay !== dayKey) {
      fired.clear(); firedForDay = dayKey;
      // Нова доба: якщо дата "по" канікул минула, режим вимикається сам
      if (expireVacation(state.settings, now)) dbHandle.save();
    }

    // Вся логіка (зміни, збіги, пріоритети) у server/bells.js
    collectDue(state, now, fired).forEach((ev) => sendPlaySound(ev.soundId, ev.priority));
  }

  app.whenReady().then(async () => {
    const userDataDir = app.getPath('userData');
    const rendererDir = path.join(__dirname, 'renderer');
    const result = await startServer({
      userDataDir, rendererDir, port: PORT,
      // Оновлення: раз на добу питаємо GitHub (адреса в server/update-config.json),
      // завантажуємо тихо, а встановлює користувач кнопкою «Оновити».
      createUpdater: (db) => createUpdater({
        state: db.state,
        save: db.save,
        currentVersion: app.getVersion(),
        updatesDir: path.join(userDataDir, 'updates'),
        downloadsDir: app.getPath('downloads'),
        configPath: path.join(__dirname, 'server', 'update-config.json'),
        transport: createElectronTransport(net),
        portable: !!process.env.PORTABLE_EXECUTABLE_FILE,
        spawnInstaller: (file) => {
          if (!app.isPackaged) throw new Error('У режимі розробки оновлення не встановлюється');
          const child = spawn(file, [], { detached: true, stdio: 'ignore' });
          child.on('error', () => {});
          child.unref();
        },
        onQuit: () => { app.isQuitting = true; app.quit(); },
        onReveal: (file) => { shell.showItemInFolder(file); },
      }),
    });
    httpServer = result.server;
    dbHandle = result.dbHandle;
    updater = result.updater;

    createWindow();
    createTray();

    setInterval(checkSchedule, 1000);

    // Перевірка оновлень: через пів хвилини після запуску і далі кожні 10 хвилин
    // (сама перевірка робить запит не частіше ніж раз на добу).
    if (updater) {
      setTimeout(() => updater.tick(), 30 * 1000);
      setInterval(() => updater.tick(), 10 * 60 * 1000);
    }
  });

  app.on('window-all-closed', () => {
    // Навмисно НЕ виходимо навіть на Windows — тримаємось у треї.
  });
  app.on('before-quit', () => { app.isQuitting = true; });
}
