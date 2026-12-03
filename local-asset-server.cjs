"use strict";
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const MIME = Object.freeze({
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.mjs':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.json':'application/json; charset=utf-8', '.png':'image/png',
  '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.svg':'image/svg+xml',
  '.ico':'image/x-icon', '.gif':'image/gif', '.webp':'image/webp',
  '.mp3':'audio/mpeg', '.wav':'audio/wav', '.ogg':'audio/ogg',
  '.woff':'font/woff', '.woff2':'font/woff2', '.ttf':'font/ttf',
});

function createAssetServer(distDirectory) {
  const root = path.resolve(distDirectory);
  if (!fs.existsSync(path.join(root, 'index.html'))) {
    throw new Error('BLOOM web export missing: dist/index.html');
  }
  return http.createServer(async (req, res) => {
    const send = (status, message) => {
      res.writeHead(status, {'Content-Type':'text/plain; charset=utf-8'});
      res.end(message);
    };
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(405,'Method not allowed');
    let pathname;
    try {
      const rawPath = (req.url || '/').split(/[?#]/,1)[0];
      if (/%2f|%5c/i.test(rawPath)) return send(400,'Invalid path');
      pathname = decodeURIComponent(rawPath);
      if (pathname.includes('\\') || pathname.includes('\0')) return send(400,'Invalid path');
    } catch { return send(400,'Invalid path'); }
    const requested = pathname === '/' ? '/index.html' : pathname;
    const file = path.resolve(root, '.' + requested);
    if (!file.startsWith(root + path.sep)) return send(403,'Forbidden');
    let stat;
    try { stat = await fs.promises.stat(file); }
    catch { return send(404,'Not found'); }
    if (!stat.isFile()) return send(404,'Not found');
    let start = 0, end = stat.size ? stat.size-1 : 0;
    let status=200;
    const range = req.headers.range;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!m || (!m[1] && !m[2])) {
        res.writeHead(416,{'Content-Range':`bytes */${stat.size}`}).end(); return;
      }
      if (m[1]) { start=Number(m[1]); end=m[2]?Number(m[2]):stat.size-1; }
      else { const suffix=Number(m[2]); start=Math.max(0,stat.size-suffix); end=stat.size-1; }
      if (start>end || start>=stat.size || !stat.size) {
        res.writeHead(416,{'Content-Range':`bytes */${stat.size}`}).end(); return;
      }
      end=Math.min(end,stat.size-1);
      status=206;
    }
    const headers={
      'Content-Type':MIME[path.extname(file).toLowerCase()]||'application/octet-stream',
      'X-Content-Type-Options':'nosniff',
      'Cache-Control':'no-store',
      'Accept-Ranges':'bytes',
      'Content-Length':status===206 ? end-start+1 : stat.size,
    };
    if (status===206) headers['Content-Range']=`bytes ${start}-${end}/${stat.size}`;
    res.writeHead(status,headers);
    if (req.method==='HEAD' || stat.size===0) {res.end();return;}
    const stream=fs.createReadStream(file, {start, end});
    stream.on('error', e=>{console.error('BLOOM asset read:',e);res.destroy(e);});
    stream.pipe(res);
  });
}
function listenLocal(server) {
  return new Promise((resolve,reject)=>{
    const error = (e)=>{server.removeListener('listening',onListening);reject(e)};
    const onListening=()=>{server.removeListener('error',error); resolve(`http://127.0.0.1:${server.address().port}/`)};
    server.once('error',error);
    server.once('listening',onListening);
    server.listen(0,'127.0.0.1');
  });
}
module.exports={createAssetServer,listenLocal};
