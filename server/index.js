// server/index.js
// Локальний сервер, що піднімається всередині Electron — роздає
// зібраний React (dist/) і API одночасно з того самого порту, щоб
// відносні fetch('/api/eduring/...') у фронтенді працювали без змін.
const express = require('express');
const path = require('path');
const { initDb } = require('./db');
const { createEduringRouter } = require('./routes');

function startServer({ userDataDir, rendererDir, port, createUpdater }) {
  const dbPath = path.join(userDataDir, 'eduring-data.json');
  const soundsDir = path.join(userDataDir, 'sounds');

  const dbHandle = initDb(dbPath);
  // Оновлення програми (необов'язково: у тестах може не бути)
  const updater = typeof createUpdater === 'function' ? createUpdater(dbHandle) : null;
  const app = express();

  app.use(express.json());
  app.use('/api/eduring', createEduringRouter(dbHandle, soundsDir, updater));
  app.use(express.static(rendererDir));
  app.get('*', (req, res) => res.sendFile(path.join(rendererDir, 'index.html')));

  return new Promise((resolve) => {
    const server = app.listen(port, '127.0.0.1', () => resolve({ server, dbHandle, updater }));
  });
}

module.exports = { startServer };
