const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Add deletedCourses state
code = code.replace(/const \[completedClasses, setCompletedClasses\] = useState<string\[\]>\(\(\) => getInitialState\('completedClasses', \[\]\)\);/, 
  "const [completedClasses, setCompletedClasses] = useState<string[]>(() => getInitialState('completedClasses', []));\n  const [deletedCourses, setDeletedCourses] = useState<string[]>(() => getInitialState('deletedCourses', []));");

// 2. Include in load from initial fetch (in useEffect)
code = code.replace(/if \(Array.isArray\(userData\.completedClasses\)\) setCompletedClasses\(userData\.completedClasses\);/,
  "if (Array.isArray(userData.completedClasses)) setCompletedClasses(userData.completedClasses);\n          if (Array.isArray(userData.deletedCourses)) setDeletedCourses(userData.deletedCourses);");

// 3. Include in load from subscribe (in useEffect)
code = code.replace(/if \(Array.isArray\(freshData\.completedClasses\)\) setCompletedClasses\(freshData\.completedClasses\);/,
  "if (Array.isArray(freshData.completedClasses)) setCompletedClasses(freshData.completedClasses);\n          if (Array.isArray(freshData.deletedCourses)) setDeletedCourses(freshData.deletedCourses);");

// 4. Update Admin fetch filtering
const adminCatMatch = "const newAdminCats = adminData.categories.filter((c: any) => c && c.id && !existing.has(c.id));";
const adminCatReplace = "const newAdminCats = adminData.categories.filter((c: any) => c && c.id && !existing.has(c.id) && !deletedCourses.includes(c.id));";
code = code.replace(adminCatMatch, adminCatReplace);

const adminClsMatch = "const newAdminCls = adminData.classes.filter((c: any) => c && c.id && !existing.has(c.id));";
const adminClsReplace = "const newAdminCls = adminData.classes.filter((c: any) => c && c.id && !existing.has(c.id) && !deletedCourses.includes(c.categoryId));";
code = code.replace(adminClsMatch, adminClsReplace);

// 5. Save deletedCourses to localStorage when dependencies change
code = code.replace(/localStorage\.setItem\('adminSettings', JSON\.stringify\(adminSettings\)\);/,
  "localStorage.setItem('adminSettings', JSON.stringify(adminSettings));\n    localStorage.setItem('deletedCourses', JSON.stringify(deletedCourses));");

code = code.replace(/}, \[categories, classes, todos, clients, purchasedClasses, completedClasses, adminSettings, creatorName\]\);/,
  "}, [categories, classes, todos, clients, purchasedClasses, completedClasses, adminSettings, creatorName, deletedCourses]);");

// 6. Include in saveWorkspace payloads
code = code.replace(/completedClasses,\n\s*};\n\s*if \(isAdmin\)/,
  "completedClasses,\n            deletedCourses,\n          };\n          if (isAdmin)");
code = code.replace(/completedClasses\n\s*};\n\s*if \(isAdmin\)/,
  "completedClasses,\n          deletedCourses\n        };\n        if (isAdmin)");
  
code = code.replace(/adminSettings, isSyncInitialized, userName, userNumber, isAdmin\]\);/,
  "adminSettings, isSyncInitialized, userName, userNumber, isAdmin, deletedCourses]);");

// 7. Update grant access payload
code = code.replace(/completedClasses: userData\?\.completedClasses \|\| \[\],/,
  "completedClasses: userData?.completedClasses || [],\n        deletedCourses: userData?.deletedCourses || [],");

fs.writeFileSync('src/App.tsx', code);
console.log("deletedCourses state integrated into sync logic.");
