const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Update AccessManagementView signature
code = code.replace(/function AccessManagementView\(\{\s*classes\s*\}\:\s*any\)/, 'function AccessManagementView({ categories }: any)');
code = code.replace(/selectedClassId/g, 'selectedCourseId');
code = code.replace(/Select Course/g, 'Select Course'); // Keep it
code = code.replace(/classes\.map\(\(c\: any\) =>/g, 'categories.map((c: any) =>');
code = code.replace(/c\.price > 0 \? \`\(BDT \$\{c\.price\}\)\`/g, 'c.price > 0 ? `(BDT ${c.price})`');
code = code.replace(/classes=\{classes\}/g, 'classes={classes} categories={categories}');

fs.writeFileSync('src/App.tsx', code);
