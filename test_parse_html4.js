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
  console.log("Substring of html around 735437:");
  console.log(html.substring(startIdx, startIdx + 1000));
}

test();
