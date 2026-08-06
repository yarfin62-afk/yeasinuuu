const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace("const setUserName = () => {};", "const setUserName = (val: string) => {};");
code = code.replace("const setUserNumber = () => {};", "const setUserNumber = (val: string) => {};");
code = code.replace("const setCreatorName = () => {};", "const setCreatorName = (val: string) => {};");

fs.writeFileSync('src/App.tsx', code);
console.log("Dummy functions patched");
