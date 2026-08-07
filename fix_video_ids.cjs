const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/videoId: '1'/g, "videoId: 'dQw4w9WgXcQ'");
code = code.replace(/videoId: '2'/g, "videoId: 'jNQXAC9IVRw'");
code = code.replace(/videoId: '3'/g, "videoId: 'M7lc1UVf-VE'");
code = code.replace(/videoId: '4'/g, "videoId: 'e-ORhEE9VVg'");
code = code.replace(/videoId: '5'/g, "videoId: 'F1B9Fk_SgI0'");
code = code.replace(/videoId: '6'/g, "videoId: 'Wch3gJG2IG4'");

fs.writeFileSync('src/App.tsx', code);
console.log("Video IDs fixed.");
