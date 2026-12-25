// preload.js
// Безпечний місток між головним процесом Electron (де тепер рахується
// час — Node.js там НЕ підлягає притриманню таймерів Chromium, навіть
// коли вікно згорнуте в трей) і самим React-вікном. Вікно лише отримує
// готову команду "зіграй цей звук", саме нічого не рахує.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('eduringDesktop', {
  onPlaySound: (callback) => {
    ipcRenderer.on('eduring-play-sound', (_event, url, priority) => callback(url, priority));
  },
});
