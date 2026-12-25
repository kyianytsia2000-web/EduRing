// server/transport-electron.js
// Мережа для оновлень через модуль net Electron: він сам бере системні
// налаштування проксі (у школах це часто потрібно). Дозволені лише https-адреси
// GitHub, перенаправлення перевіряються на кожному кроці.
const fs = require('fs');
const { isAllowedUrl } = require('./updater');

const MAX_REDIRECTS = 5;

function createElectronTransport(net) {
  function open(url, headers, idleMs, onResponse, onError) {
    let redirects = 0;
    let timer = null;
    let req = null;
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { try { req.abort(); } catch {} onError(new Error('Час очікування вичерпано')); }, idleMs);
    };
    const fail = (e) => { clearTimeout(timer); onError(e); };
    if (!isAllowedUrl(url)) return fail(new Error('Адресу не дозволено'));
    req = net.request({ method: 'GET', url, redirect: 'manual' });
    Object.keys(headers || {}).forEach((k) => req.setHeader(k, headers[k]));
    req.on('redirect', (status, method, redirectUrl) => {
      if (++redirects > MAX_REDIRECTS || !isAllowedUrl(redirectUrl)) {
        try { req.abort(); } catch {}
        return fail(new Error('Перенаправлення не дозволено'));
      }
      arm();
      req.followRedirect();
    });
    req.on('response', (res) => { arm(); onResponse(res, arm, () => clearTimeout(timer)); });
    req.on('error', fail);
    arm();
    req.end();
  }

  return {
    getJson(url, headers) {
      return new Promise((resolve, reject) => {
        open(url, headers, 30000, (res, arm, done) => {
          const chunks = [];
          res.on('data', (c) => { chunks.push(c); arm(); });
          res.on('end', () => {
            done();
            let json = null;
            try { json = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch {}
            resolve({ status: res.statusCode, json });
          });
          res.on('error', (e) => { done(); reject(e); });
          res.on('aborted', () => { done(); reject(new Error('Обірвано')); });
        }, reject);
      });
    },
    download(url, dest, headers, onProgress) {
      return new Promise((resolve, reject) => {
        open(url, headers, 90000, (res, arm, done) => {
          if (res.statusCode !== 200) { done(); try { res.on('data', () => {}); } catch {} return reject(new Error(`HTTP ${res.statusCode}`)); }
          const cl = res.headers && res.headers['content-length'];
          const total = Number(Array.isArray(cl) ? cl[0] : cl) || 0;
          let got = 0;
          const out = fs.createWriteStream(dest);
          let finished = false;
          const fin = (err) => { if (finished) return; finished = true; done(); if (err) { try { out.destroy(); } catch {} reject(err); } };
          out.on('error', fin);
          out.on('finish', () => { if (finished) return; finished = true; done(); resolve({ bytes: got }); });
          res.on('data', (c) => { got += c.length; arm(); out.write(c); if (onProgress) onProgress(got, total); });
          res.on('end', () => { if (!finished) out.end(); });
          res.on('error', fin);
          res.on('aborted', () => fin(new Error('Обірвано')));
        }, reject);
      });
    },
  };
}

module.exports = { createElectronTransport };
