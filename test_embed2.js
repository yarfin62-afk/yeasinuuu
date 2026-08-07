import fetch from 'node-fetch';

async function testEmbed2() {
  const url = `https://www.youtube.com/embed/videoseries?list=PL4cUxeGkcC9gC8gpyfRh-_68F247952pL`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/123.0.0.0 Safari/537.36' }
  });
  const html = await res.text();
  
  // Find ytcfg or INITIAL_PLAYER_RESPONSE or similar
  const idx = html.indexOf('ytInitialData');
  console.log("ytInitialData idx:", idx);
  
  const idxPlayer = html.indexOf('ytInitialPlayerResponse');
  console.log("ytInitialPlayerResponse idx:", idxPlayer);

  // Search for any 11-char video IDs or watch URLs
  const watchMatches = [...html.matchAll(/\/watch\?v=([a-zA-Z0-9_-]{11})/g)].map(m => m[1]);
  console.log("watch matches:", [...new Set(watchMatches)]);

  // Let's search for "PL4cUxeGkcC9gC8gpyfRh-_68F247952pL" in html
  console.log("Contains list ID:", html.includes('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL'));
}

testEmbed2();
