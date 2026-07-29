// GET /api/youtube?q=search+terms
// Returns: { found: boolean, id?: string, title?: string }
// Keeps YOUTUBE_API_KEY server-side (set in Vercel project env vars).

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });

  if (!process.env.YOUTUBE_API_KEY) {
    return res.status(500).json({ error: 'YOUTUBE_API_KEY is not set on the server.' });
  }

  try {
    const q = req.query.q;
    if (!q) return res.status(400).json({ error: 'q is required' });

    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=1&type=video&safeSearch=strict&q=${encodeURIComponent(q)}&key=${process.env.YOUTUBE_API_KEY}`;
    const r = await fetch(url);
    const data = await r.json();

    if (!r.ok) return res.status(r.status).json({ error: data });

    const item = data.items && data.items[0];
    if (!item) return res.status(200).json({ found: false });

    res.status(200).json({ found: true, id: item.id.videoId, title: item.snippet.title });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
