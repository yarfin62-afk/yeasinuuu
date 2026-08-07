import fetch from 'node-fetch';

async function test() {
  const playlistId = 'PLbpi6ZahtOH6Blw3RGYpWkSmyN0144k4E';
  const url = `https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`;
  try {
    const res = await fetch(url);
    const text = await res.text();
    console.log("Status:", res.status);
    console.log("Snippet:", text.substring(0, 500));
  } catch (err) {
    console.error(err);
  }
}
test();
