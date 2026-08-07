import fetch from 'node-fetch';

async function fetchPlaylist(playlistId) {
  const url = `https://www.youtube.com/playlist?list=${playlistId}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9'
    }
  });
  const html = await res.text();
  
  // Extract ytInitialData
  const match = html.match(/var ytInitialData = ({.*?});<\/script>/) || html.match(/window\["ytInitialData"\] = ({.*?});/);
  if (!match) {
    console.log("Could not find ytInitialData");
    return [];
  }
  
  try {
    const data = JSON.parse(match[1]);
    const playlistTitle = data?.metadata?.playlistMetadataRenderer?.title || "Playlist Course";
    
    // Extract video items
    const contents = data?.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer?.contents || [];
    
    const videos = [];
    for (const item of contents) {
      const v = item.playlistVideoRenderer;
      if (v) {
        videos.push({
          videoId: v.videoId,
          title: v.title?.runs?.[0]?.text || 'Video',
          lengthText: v.lengthText?.simpleText || '10:00',
          thumbnail: v.thumbnail?.thumbnails?.[0]?.url
        });
      }
    }
    console.log("Playlist Title:", playlistTitle);
    console.log("Total Videos found:", videos.length);
    console.log("First 3 Videos:", videos.slice(0, 3));
    return videos;
  } catch (e) {
    console.error("Parse error:", e);
    return [];
  }
}

// Test with a real popular YouTube playlist
fetchPlaylist('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
