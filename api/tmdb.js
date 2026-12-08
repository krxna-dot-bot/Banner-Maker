// Vercel serverless function: forwards TMDB requests and adds the secret key on the server.
// The key comes from the TMDB_API_KEY environment variable set in the Vercel dashboard.
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

module.exports = async function handler(req, res) {
  try {
    const KEY = (process.env.TMDB_API_KEY || '').trim();
    if (!KEY) return send(res, 500, { error: 'TMDB_API_KEY is not set in Vercel' });

    const incoming = new URL(req.url, 'http://localhost');
    const p = incoming.searchParams.get('path') || '';
    if (!/^[\w/-]+$/.test(p)) return send(res, 400, { error: 'Bad path' });

    const url = new URL('https://api.themoviedb.org/3/' + p);
    incoming.searchParams.forEach((v, k) => { if (k !== 'path') url.searchParams.set(k, v); });
    const headers = {};
    if (KEY.length > 40) headers.Authorization = 'Bearer ' + KEY; else url.searchParams.set('api_key', KEY);

    const r = await fetch(url, { headers });
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    send(res, r.status, await r.text());
  } catch (e) {
    send(res, 502, { error: 'Proxy failed: ' + e.message });
  }
};