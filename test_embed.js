import fetch from 'node-fetch';

async function testEmbed(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const url = `https://www.youtube.com/embed/videoseries?list=${cleanId}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/123.0.0.0 Safari/537.36' }
  });
  const html = await res.text();
  console.log("HTML length:", html.length);

  // Search for videoIds or ytInitialData in embed HTML
  const videoIds = [...new Set([...html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)].map(m => m[1]))];
  console.log("Found video IDs in embed HTML:", videoIds.length, videoIds);

  // Search for playlist title
  const titleMatch = html.match(/"title":"([^"]+)"/);
  console.log("Title match:", titleMatch ? titleMatch[1] : null);
}

testEmbed('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
