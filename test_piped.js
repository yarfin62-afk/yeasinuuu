import fetch from 'node-fetch';

async function testPiped(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const instances = [
    `https://api.piped.video/playlists/${cleanId}`,
    `https://pipedapi.kavin.rocks/playlists/${cleanId}`,
    `https://pipedapi.adminforge.de/playlists/${cleanId}`
  ];

  for (const u of instances) {
    try {
      console.log("Fetching:", u);
      const res = await fetch(u, { timeout: 4000 });
      console.log("Status:", res.status);
      if (res.ok) {
        const data = await res.json();
        console.log("Piped Title:", data.name);
        console.log("Related videos:", data.relatedStreams?.length);
        if (data.relatedStreams?.length > 0) {
          console.log("First stream:", data.relatedStreams[0].title, data.relatedStreams[0].url);
        }
        return data;
      }
    } catch (e) {
      console.error("Error fetching", u, e.message);
    }
  }
}

testPiped('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
