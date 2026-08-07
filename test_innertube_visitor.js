import fetch from 'node-fetch';

async function testVisitor(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const pageUrl = `https://www.youtube.com/playlist?list=${cleanId}`;
  
  const pageRes = await fetch(pageUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9'
    }
  });
  const html = await pageRes.text();

  const apiKeyMatch = html.match(/"INNERTUBE_API_KEY":"([a-zA-Z0-9_-]+)"/);
  const apiKey = apiKeyMatch ? apiKeyMatch[1] : null;

  const visitorMatch = html.match(/"visitorData":"([^"]+)"/);
  const visitorData = visitorMatch ? visitorMatch[1] : null;

  console.log("API Key:", apiKey);
  console.log("Visitor Data:", visitorData ? visitorData.substring(0, 30) + "..." : null);

  if (!apiKey) return;

  const browseUrl = `https://www.youtube.com/youtubei/v1/browse?key=${apiKey}`;
  const payload = {
    context: {
      client: {
        clientName: 'WEB',
        clientVersion: '2.20240301.00.00',
        hl: 'en',
        gl: 'US',
        visitorData: visitorData
      }
    },
    browseId: `VL${cleanId}`
  };

  const browseRes = await fetch(browseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  console.log("Browse status:", browseRes.status);
  const data = await browseRes.json();
  const jsonStr = JSON.stringify(data);
  console.log("Response JSON length:", jsonStr.length);

  // Search for videos in data
  function findVideos(obj, results = []) {
    if (!obj || typeof obj !== 'object') return results;
    if (obj.playlistVideoRenderer) {
      const v = obj.playlistVideoRenderer;
      if (v.videoId) {
        results.push({
          videoId: v.videoId,
          title: v.title?.runs?.[0]?.text || 'Video Lesson',
          durationText: v.lengthText?.simpleText || '10:00',
          thumbnail: v.thumbnail?.thumbnails?.[0]?.url || `https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg`
        });
      }
    }
    for (const key of Object.keys(obj)) {
      findVideos(obj[key], results);
    }
    return results;
  }

  const videos = findVideos(data);
  console.log("FOUND VIDEOS:", videos.length);
  if (videos.length > 0) {
    console.log("First 3:", videos.slice(0, 3));
  }
}

testVisitor('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
