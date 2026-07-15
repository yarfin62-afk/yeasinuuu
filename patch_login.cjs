const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Inside login handler, we should ensure activeTab is set to dashboard
// Let's find the login handler:
//               <button 
//                 onClick={() => {
//                   if (loginName.trim() && loginNumber.trim()) {
//                     setUserName(loginName.trim());
//                     setUserNumber(loginNumber.trim());
//                   }
//                 }}
code = code.replace(
  /setUserName\(loginName\.trim\(\)\);\s*setUserNumber\(loginNumber\.trim\(\)\);/g,
  "setUserName(loginName.trim());\n                    setUserNumber(loginNumber.trim());\n                    setActiveTab('dashboard');"
);

fs.writeFileSync('src/App.tsx', code);
