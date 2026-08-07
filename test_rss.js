import fetch from 'node-fetch';

async function testRss(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const url = `https://www.youtube.com/feeds/videos.xml?playlist_id=${cleanId}`;
  console.log("Fetching RSS:", url);
  const res = await fetch(url);
  console.log("RSS Status:", res.status);
  const xml = await res.text();
  console.log("XML Length:", xml.length);
  if (res.status === 200) {
    console.log("XML Snippet:", xml.substring(0, 800));
    // Extract videoId and title
    const videoMatches = [...xml.matchAll(/<yt:videoId>(.*?)<\/yt:videoId>\s*<yt:channelId>.*?<\/yt:channelId>\s*<title>(.*?)<\/title>/gs)];
    console.log("Video matches:", videoMatches.length);
    for (const m of videoMatches.slice(0, 5)) {
      console.log("- ", m[1], ":", m[2]);
    }
  }
}

testRss('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
