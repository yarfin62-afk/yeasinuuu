const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Update ProfileView props in App.tsx
code = code.replace(/<ProfileView \n\s*key="profile"/, 
  `<ProfileView \n              key="profile"\n              categories={categories}\n              setCategories={setCategories}\n              classes={classes}\n              setClasses={setClasses}\n              deletedCourses={deletedCourses}\n              setDeletedCourses={setDeletedCourses}`);

// Update ProfileView definition
code = code.replace(/function ProfileView\(\{ userName, setUserName, userNumber, setUserNumber, syncStatus, lastSyncedAt, isAdmin, adminSettings, setAdminSettings, onLogout \}: any\) \{/,
  "function ProfileView({ userName, setUserName, userNumber, setUserNumber, syncStatus, lastSyncedAt, isAdmin, adminSettings, setAdminSettings, onLogout, categories, setCategories, classes, setClasses, deletedCourses, setDeletedCourses }: any) {");

fs.writeFileSync('src/App.tsx', code);
console.log("ProfileView props updated.");
