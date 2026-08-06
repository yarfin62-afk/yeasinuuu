const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const strToReplace1 = `  const userName = 'Personal User';
  const userNumber = 'personal-user-id';
  const creatorName = 'Personal User';
  const setUserName = (val: string) => {};
  const setUserNumber = (val: string) => {};
  const setCreatorName = (val: string) => {};`;

const replacement1 = `  const [userName, setUserName] = useState(() => localStorage.getItem('userName') || '');
  const [userNumber, setUserNumber] = useState(() => localStorage.getItem('userNumber') || '');
  const [userPassword, setUserPassword] = useState(() => localStorage.getItem('userPassword') || '');
  const [creatorName, setCreatorName] = useState(() => localStorage.getItem('creatorName') || '');`;

code = code.replace(strToReplace1, replacement1);

const strToReplace2 = `  const isAdmin = true;
  const ADMIN_NUMBER = 'personal-user-id';`;

const replacement2 = `  const isAdmin = userName === 'yeasinshah' && userNumber === '556677';
  const ADMIN_NUMBER = '556677';`;

code = code.replace(strToReplace2, replacement2);

fs.writeFileSync('src/App.tsx', code);
console.log("Auth states patched");
