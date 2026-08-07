import fetch from 'node-fetch';

async function fetchPlaylistInnertube(playlistId) {
  // Ensure VL prefix if not present
  const browseId = playlistId.startsWith('VL') ? playlistId : 'VL' + playlistId;
  const url = 'https://www.youtube.com/youtubei/v1/browse?prettyPrint=false';
  
  const payload = {
    context: {
      client: {
        clientName: 'WEB',
        clientVersion: '2.20240101.00.00',
        hl: 'en',
        gl: 'US'
      }
    },
    browseId: browseId
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    const data = await res.json();
    console.log("Innertube status:", res.status);

    // Extract title
    const playlistTitle = data?.header?.playlistHeaderRenderer?.title?.runs?.[0]?.text ||
                          data?.metadata?.playlistMetadataRenderer?.title || "YouTube Playlist";

    // Extract videos
    const contents = data?.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer?.contents || [];

    const videos = [];
    for (const item of contents) {
      const v = item.playlistVideoRenderer;
      if (v && v.videoId) {
        videos.push({
          videoId: v.videoId,
          title: v.title?.runs?.[0]?.text || 'Video Lesson',
          duration: v.lengthText?.simpleText || '10:00',
          thumbnail: v.thumbnail?.thumbnails?.[0]?.url || `https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg`
        });
      }
    }

    console.log("Playlist Title:", playlistTitle);
    console.log("Total Videos found:", videos.length);
    if (videos.length > 0) {
      console.log("First 3 Videos:", videos.slice(0, 3));
    }
  } catch (err) {
    console.error("Innertube error:", err);
  }
}

fetchPlaylistInnertube('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
