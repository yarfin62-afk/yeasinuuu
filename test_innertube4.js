import fetch from 'node-fetch';

async function testAndroid(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const url = 'https://www.youtube.com/youtubei/v1/browse';
  
  const clients = [
    { clientName: 'ANDROID', clientVersion: '19.09.37', hl: 'en', gl: 'US' },
    { clientName: 'MWEB', clientVersion: '2.20240301.00.00', hl: 'en', gl: 'US' },
    { clientName: 'TVHTML5', clientVersion: '7.20240301.00.00', hl: 'en', gl: 'US' }
  ];

  for (const client of clients) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        context: { client },
        browseId: `VL${cleanId}`
      })
    });
    console.log(`Client ${client.clientName} status:`, res.status);
    if (res.status === 200) {
      const data = await res.json();
      const jsonStr = JSON.stringify(data);
      const videoMatches = [...new Set([...jsonStr.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)].map(m => m[1]))];
      console.log(`Found ${videoMatches.length} videos:`, videoMatches.slice(0, 5));
    }
  }
}

testAndroid('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
