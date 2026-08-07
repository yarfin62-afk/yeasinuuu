import fetch from 'node-fetch';

async function testMweb(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const url = 'https://www.youtube.com/youtubei/v1/browse';
  
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      context: {
        client: {
          clientName: 'MWEB',
          clientVersion: '2.20240301.00.00',
          hl: 'en',
          gl: 'US'
        }
      },
      browseId: `VL${cleanId}`
    })
  });
  
  const data = await res.json();
  // Search for playlistVideoRenderer or compactVideoRenderer
  const jsonStr = JSON.stringify(data);
  console.log("JSON Length:", jsonStr.length);
  
  // Find titles and videoIds
  // In MWEB, items are inside contents -> singleColumnBrowseResultsRenderer -> sectionListRenderer -> ...
  const matches = [...jsonStr.matchAll(/"playlistVideoRenderer":\s*({.*?})/g)];
  console.log("playlistVideoRenderer matches:", matches.length);

  // Let's search for "videoId" anywhere
  const vIds = [...jsonStr.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)].map(m => m[1]);
  console.log("All videoIds:", vIds);

  // Let's print header title
  const headerTitle = data?.header?.playlistHeaderRenderer?.title?.runs?.[0]?.text || data?.metadata?.playlistMetadataRenderer?.title;
  console.log("Header Title:", headerTitle);
}

testMweb('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
