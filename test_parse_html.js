import fetch from 'node-fetch';

async function parsePlaylistHtml(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const pageUrl = `https://www.youtube.com/playlist?list=${cleanId}`;
  
  const res = await fetch(pageUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    }
  });

  const html = await res.text();
  console.log("HTML length:", html.length);

  // Search for ytInitialData
  const startIndex = html.indexOf('var ytInitialData = {');
  if (startIndex !== -1) {
    const jsonStart = startIndex + 'var ytInitialData = '.length;
    let openBrackets = 0;
    let jsonEnd = -1;
    for (let i = jsonStart; i < html.length; i++) {
      if (html[i] === '{') openBrackets++;
      else if (html[i] === '}') {
        openBrackets--;
        if (openBrackets === 0) {
          jsonEnd = i + 1;
          break;
        }
      }
    }
    if (jsonEnd !== -1) {
      const jsonStr = html.substring(jsonStart, jsonEnd);
      console.log("Found ytInitialData! Length:", jsonStr.length);
      try {
        const data = JSON.parse(jsonStr);
        
        // Extract title
        const title = data?.metadata?.playlistMetadataRenderer?.title ||
                      data?.header?.playlistHeaderRenderer?.title?.runs?.[0]?.text || "YouTube Playlist";

        // Extract videos
        let contents = [];
        try {
          contents = data?.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer?.contents || [];
        } catch(e){}

        if (!contents || contents.length === 0) {
          // Try regex on jsonStr for videoIds and titles
          const videoItems = [...jsonStr.matchAll(/"playlistVideoRenderer":\s*({.*?}),"playlistVideoListRenderer"/gs)];
          console.log("Regex video items matched:", videoItems.length);
        }

        const videos = [];
        for (const item of contents) {
          const v = item.playlistVideoRenderer;
          if (v && v.videoId) {
            videos.push({
              videoId: v.videoId,
              title: v.title?.runs?.[0]?.text || 'Video Lesson',
              durationText: v.lengthText?.simpleText || '10:00',
              durationMinutes: parseDurationToMinutes(v.lengthText?.simpleText || '10:00')
            });
          }
        }

        console.log("Playlist Title:", title);
        console.log("Total Videos Extracted:", videos.length);
        if (videos.length > 0) {
          console.log("First 3 Videos:", videos.slice(0, 3));
        }
        return { title, videos };
      } catch(e) {
        console.error("JSON Parse error:", e);
      }
    }
  } else {
    console.log("ytInitialData not found via string index");
  }
}

function parseDurationToMinutes(str) {
  if (!str) return 10;
  const parts = str.split(':').map(Number);
  if (parts.length === 3) return parts[0]*60 + parts[1];
  if (parts.length === 2) return parts[0];
  return 10;
}

parsePlaylistHtml('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
