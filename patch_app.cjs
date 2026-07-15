const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Update AccessManagementView signature
code = code.replace(/function AccessManagementView\(\{\s*classes\s*\}\:\s*any\)/, 'function AccessManagementView({ categories }: any)');
code = code.replace(/selectedClassId/g, 'selectedCourseId');
code = code.replace(/setSelectedClassId/g, 'setSelectedCourseId');
code = code.replace(/classes\.map\(\(c\: any\) =>/g, 'categories.map((c: any) =>');
code = code.replace(/AccessManagementView\s*\n\s*key="clients"\s*\n\s*classes=\{classes\}/g, 'AccessManagementView\n              key="clients"\n              categories={categories}');
fs.writeFileSync('src/App.tsx', code);
