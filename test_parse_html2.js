import fetch from 'node-fetch';

async function test() {
  const pageUrl = `https://www.youtube.com/playlist?list=PL4cUxeGkcC9gC8gpyfRh-_68F247952pL`;
  const res = await fetch(pageUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36'
    }
  });

  const html = await res.text();
  // Find all matches for "ytInitialData"
  const idxs = [];
  let pos = html.indexOf('ytInitialData');
  while (pos !== -1) {
    idxs.push(pos);
    pos = html.indexOf('ytInitialData', pos + 1);
  }
  console.log("ytInitialData positions:", idxs);

  for (const idx of idxs) {
    console.log("Snippet at", idx, ":", html.substring(idx - 20, idx + 200));
  }
}

test();
