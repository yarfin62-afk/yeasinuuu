import fetch from 'node-fetch';

async function testListAjax(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const urls = [
    `https://www.youtube.com/list_ajax?style=json&action_get_list=1&list=${cleanId}`,
    `https://www.youtube.com/oembed?url=https://www.youtube.com/playlist?list=${cleanId}&format=json`,
    `https://www.youtube.com/embed/videoseries?list=${cleanId}`
  ];

  for (const u of urls) {
    console.log("Testing:", u);
    try {
      const res = await fetch(u, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/123.0.0.0 Safari/537.36' }
      });
      console.log("Status:", res.status);
      const text = await res.text();
      console.log("Length:", text.length, "Snippet:", text.substring(0, 300));
    } catch(e) {
      console.error(e);
    }
  }
}

testListAjax('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
