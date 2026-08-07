import fetch from 'node-fetch';

async function getInnertubeKeyAndPlaylist(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const pageUrl = `https://www.youtube.com/playlist?list=${cleanId}`;
  
  const pageRes = await fetch(pageUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9'
    }
  });
  const html = await pageRes.text();

  // Extract INNERTUBE_API_KEY
  const apiKeyMatch = html.match(/"INNERTUBE_API_KEY":"([a-zA-Z0-9_-]+)"/);
  const apiKey = apiKeyMatch ? apiKeyMatch[1] : null;
  console.log("Found API Key:", apiKey);

  if (!apiKey) {
    console.log("No API key found in page HTML");
    return;
  }

  // Call browse endpoint with key
  const browseUrl = `https://www.youtube.com/youtubei/v1/browse?key=${apiKey}`;
  const payload = {
    context: {
      client: {
        clientName: 'WEB',
        clientVersion: '2.20240301.00.00',
        hl: 'en'
      }
    },
    browseId: `VL${cleanId}`
  };

  const browseRes = await fetch(browseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await browseRes.json();
  console.log("Browse Response status:", browseRes.status);

  // Extract playlist title
  const title = data?.header?.playlistHeaderRenderer?.title?.runs?.[0]?.text ||
                data?.metadata?.playlistMetadataRenderer?.title || "Playlist";

  // Extract video items
  const contents = data?.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer?.contents || [];

  const videos = [];
  for (const item of contents) {
    const v = item.playlistVideoRenderer;
    if (v && v.videoId) {
      videos.push({
        videoId: v.videoId,
        title: v.title?.runs?.[0]?.text || 'Video Lesson',
        durationText: v.lengthText?.simpleText || '10:00',
        durationMinutes: v.lengthText?.simpleText ? parseDurationToMinutes(v.lengthText.simpleText) : 10,
        thumbnail: v.thumbnail?.thumbnails?.[0]?.url || `https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg`
      });
    }
  }

  function parseDurationToMinutes(str) {
    const parts = str.split(':').map(Number);
    if (parts.length === 3) return parts[0]*60 + parts[1];
    if (parts.length === 2) return parts[0];
    return 10;
  }

  console.log("Playlist Title:", title);
  console.log("Extracted Videos Count:", videos.length);
  if (videos.length > 0) {
    console.log("First 3 Videos:", videos.slice(0, 3));
  }
}

getInnertubeKeyAndPlaylist('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
