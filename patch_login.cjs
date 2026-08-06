const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Replace state declarations
code = code.replace(
  "  const [userName, setUserName] = useState(() => localStorage.getItem('userName') || '');\n  const [userNumber, setUserNumber] = useState(() => localStorage.getItem('userNumber') || '');\n  const [creatorName, setCreatorName] = useState(() => localStorage.getItem('creatorName') || '');",
  "  const userName = 'Personal User';\n  const userNumber = 'personal-user-id';\n  const creatorName = 'Personal User';\n  const setUserName = () => {};\n  const setUserNumber = () => {};\n  const setCreatorName = () => {};"
);

code = code.replace(
  "  const isAdmin = userName === 'yeasinshah' && userNumber === '556677';\n  const ADMIN_NUMBER = '556677';",
  "  const isAdmin = true;\n  const ADMIN_NUMBER = 'personal-user-id';"
);

// 2. Remove the isLoggedIn block entirely (lines 451 to around 535)
const isLoggedInStart = code.indexOf('if (!isLoggedIn) {');
if (isLoggedInStart !== -1) {
  // Find the end of this block by finding the next line after the block
  const nextBlock = code.indexOf('if (isLoggedIn && !isSyncInitialized) {');
  if (nextBlock !== -1) {
    code = code.substring(0, isLoggedInStart) + "\n  " + code.substring(nextBlock);
  }
}

// 3. Remove "if (isLoggedIn && !isSyncInitialized) {" wrapping
code = code.replace(
  "if (isLoggedIn && !isSyncInitialized) {",
  "if (!isSyncInitialized) {"
);

fs.writeFileSync('src/App.tsx', code);
console.log("Login patched.");
