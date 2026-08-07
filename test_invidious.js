import fetch from 'node-fetch';

async function testInvidious(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const instances = [
    `https://inv.tux.pizza/api/v1/playlists/${cleanId}`,
    `https://vid.puffyan.us/api/v1/playlists/${cleanId}`,
    `https://invidious.nerdvpn.de/api/v1/playlists/${cleanId}`,
    `https://api.invidious.io/instances/1`
  ];

  for (const url of instances) {
    try {
      console.log("Testing:", url);
      const res = await fetch(url, { timeout: 3000 });
      if (res.ok) {
        const data = await res.json();
        console.log("Success from:", url);
        console.log("Title:", data.title);
        console.log("Videos count:", data.videos?.length);
        if (data.videos?.length > 0) {
          console.log("First video:", data.videos[0].title, data.videos[0].videoId);
        }
        return;
      }
    } catch (e) {
      console.log("Failed:", url, e.message);
    }
  }
}

testInvidious('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
