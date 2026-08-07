import fetch from 'node-fetch';

async function test() {
  const pageUrl = `https://www.youtube.com/playlist?list=PL4cUxeGkcC9gC8gpyfRh-_68F247952pL`;
  const res = await fetch(pageUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9'
    }
  });

  const html = await res.text();
  const startStr = 'var ytInitialData = ';
  const startIdx = html.indexOf(startStr);
  if (startIdx !== -1) {
    const jsonStart = startIdx + startStr.length;
    const endIdx = html.indexOf(';</script>', jsonStart);
    if (endIdx !== -1) {
      const jsonStr = html.substring(jsonStart, endIdx);
      console.log("JSON Length:", jsonStr.length);
      const data = JSON.parse(jsonStr);

      // Recursively search for all objects with "playlistVideoRenderer" or "videoId"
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
      
      // Get playlist title
      let playlistTitle = "YouTube Playlist";
      function findTitle(obj) {
        if (!obj || typeof obj !== 'object') return null;
        if (obj.playlistHeaderRenderer && obj.playlistHeaderRenderer.title) {
          return obj.playlistHeaderRenderer.title.runs?.[0]?.text || obj.playlistHeaderRenderer.title.simpleText;
        }
        if (obj.playlistMetadataRenderer && obj.playlistMetadataRenderer.title) {
          return obj.playlistMetadataRenderer.title;
        }
        for (const k of Object.keys(obj)) {
          const t = findTitle(obj[k]);
          if (t) return t;
        }
        return null;
      }

      const foundTitle = findTitle(data);
      if (foundTitle) playlistTitle = foundTitle;

      console.log("PLAYLIST TITLE:", playlistTitle);
      console.log("TOTAL VIDEOS FOUND:", videos.length);
      console.log("FIRST 3 VIDEOS:", videos.slice(0, 3));
    }
  }
}

test();
