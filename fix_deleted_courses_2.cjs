const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Update CoursesView props in App.tsx
code = code.replace(/<CoursesView \n\s*key="courses"\n\s*categories=\{categories\} \n\s*setCategories=\{setCategories\} \n\s*classes=\{classes\}\n\s*setClasses=\{setClasses\}\n\s*purchasedClasses=\{purchasedClasses\}\n\s*completedClasses=\{completedClasses\}\n\s*isAdmin=\{isAdmin\}\n\s*adminSettings=\{adminSettings\}\n\s*onPlay=\{playVideo\}\n\s*\/>/, 
  `<CoursesView \n              key="courses"\n              categories={categories} \n              setCategories={setCategories} \n              classes={classes}\n              setClasses={setClasses}\n              purchasedClasses={purchasedClasses}\n              completedClasses={completedClasses}\n              isAdmin={isAdmin}\n              adminSettings={adminSettings}\n              onPlay={playVideo}\n              deletedCourses={deletedCourses}\n              setDeletedCourses={setDeletedCourses}\n            />`);

// Update CoursesView definition
code = code.replace(/function CoursesView\(\{ categories, setCategories, classes, setClasses, purchasedClasses, completedClasses, isAdmin, adminSettings, onPlay \}: any\) \{/,
  "function CoursesView({ categories, setCategories, classes, setClasses, purchasedClasses, completedClasses, isAdmin, adminSettings, onPlay, deletedCourses, setDeletedCourses }: any) {");

// Update confirmDeleteCategory in CoursesView
code = code.replace(/localStorage\.setItem\('classes', JSON\.stringify\(newCls\)\);/, 
  `localStorage.setItem('classes', JSON.stringify(newCls));\n    if (setDeletedCourses) {\n      const newDeleted = [...(deletedCourses || []), targetId];\n      setDeletedCourses(newDeleted);\n      localStorage.setItem('deletedCourses', JSON.stringify(newDeleted));\n    }`);

fs.writeFileSync('src/App.tsx', code);
console.log("CoursesView updated for deletedCourses logic.");
