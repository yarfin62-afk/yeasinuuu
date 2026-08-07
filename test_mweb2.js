import fetch from 'node-fetch';

async function testMweb2(playlistId) {
  const cleanId = playlistId.replace(/^VL/, '');
  const res = await fetch('https://www.youtube.com/youtubei/v1/browse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      context: { client: { clientName: 'MWEB', clientVersion: '2.20240301.00.00', hl: 'en', gl: 'US' } },
      browseId: `VL${cleanId}`
    })
  });
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2).substring(0, 1500));
}

testMweb2('PL4cUxeGkcC9gC8gpyfRh-_68F247952pL');
