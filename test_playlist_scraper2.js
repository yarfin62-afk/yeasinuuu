import fetch from 'node-fetch';

async function fetchPlaylist(playlistId) {
  const url = `https://www.youtube.com/playlist?list=${playlistId}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9'
    }
  });
  const html = await res.text();
  
  // Find videoId patterns in the HTML or regex
  // YouTube playlist HTML embeds videoId and title in JSON structures
  const videoMatches = [...html.matchAll(/"playlistVideoRenderer":\s*({.*?}),"playlistVideoListRenderer"/gs)];
  console.log("Matched blocks:", videoMatches.length);
  
  // Alternative: match "videoId":"..."
  const videoIds = [...new Set([...html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)].map(m => m[1]))];
  console.log("Video IDs matched:", videoIds.length, videoIds.slice(0, 5));

  // Extract playlist title
  const titleMatch = html.match(/<meta property="og:title" content="(.*?)">/) || html.match(/<title>(.*?) - YouTube<\/title>/);
  console.log("Playlist Title:", titleMatch ? titleMatch[1] : "Playlist");
}

fetchPlaylist('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
