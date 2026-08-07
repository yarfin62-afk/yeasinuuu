import fetch from 'node-fetch';

async function testBrowseId(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const pageRes = await fetch(`https://www.youtube.com/playlist?list=${cleanId}`, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const html = await pageRes.text();
  const apiKey = html.match(/"INNERTUBE_API_KEY":"([a-zA-Z0-9_-]+)"/)?.[1];
  
  for (const bId of [cleanId, `VL${cleanId}`]) {
    const browseRes = await fetch(`https://www.youtube.com/youtubei/v1/browse?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        context: {
          client: {
            clientName: 'WEB',
            clientVersion: '2.20240301.00.00',
            hl: 'en'
          }
        },
        browseId: bId
      })
    });
    console.log(`Browse ID ${bId} status:`, browseRes.status);
    if (browseRes.status === 200) {
      const data = await browseRes.json();
      console.log("Keys in response:", Object.keys(data));
      // Check for videos
      const jsonStr = JSON.stringify(data);
      const videoMatches = [...jsonStr.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)];
      console.log("Found video IDs:", videoMatches.length);
      if (videoMatches.length > 0) {
        const uniqueIds = [...new Set(videoMatches.map(m => m[1]))];
        console.log("Unique video IDs:", uniqueIds.slice(0, 5));
      }
    }
  }
}

testBrowseId('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
