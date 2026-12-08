// Serves index.html and forwards TMDB requests, adding the API key here so it never reaches the browser.
// Needs Node 18+. Put TMDB_API_KEY in .env, then run: node server.js
const http = require('http'), fs = require('fs'), path = require('path');
try {
  fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(l => {
    const m = l.match(/^\s*(\w+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  });
} catch (e) {}
const KEY = process.env.59cf1eadc2a0ada3669fac8dd019972a, PORT = process.env.PORT || 3000;
if (!KEY) { console.error('Missing TMDB_API_KEY. Add it to the .env file.'); process.exit(1); }

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  if (u.pathname.startsWith('/api/tmdb/')) {
    const t = new URL('https://api.themoviedb.org/3/' + u.pathname.slice('/api/tmdb/'.length));
    u.searchParams.forEach((v, k) => t.searchParams.set(k, v));
    const headers = {};
    if (KEY.length > 40) headers.Authorization = 'Bearer ' + KEY; else t.searchParams.set('api_key', KEY);
    try {
      const r = await fetch(t, { headers });
      res.writeHead(r.status, { 'Content-Type': 'application/json' });
      res.end(await r.text());
    } catch (e) { res.writeHead(502, { 'Content-Type': 'application/json' }); res.end('{"error":"TMDB unreachable"}'); }
    return;
  }
  if (u.pathname === '/' || u.pathname === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return fs.createReadStream(path.join(__dirname, 'index.html')).pipe(res);
  }
  res.writeHead(404); res.end('Not found');
}).listen(PORT, () => console.log('Banner maker running at http://localhost:' + PORT));
