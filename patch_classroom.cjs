const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  /const isPaid = currentClass\.price > 0;\n\s*const hasPurchased = isAdmin || !isPaid || purchasedClasses\.includes\(currentClass\.id\);/g,
  "const isPaid = category?.price > 0;\n  const hasPurchased = isAdmin || !isPaid || purchasedClasses.includes(category?.id);"
);

code = code.replace(
  /const message = \`Hello Admin, I have paid BDT \$\{currentClass\.price\} for the course "\$\{currentClass\.name\}"\.\\n\\nTransaction ID: \$\{transactionId\}\\n\\nMy Registration Number: \$\{localStorage\.getItem\('userNumber'\)\}\`;/g,
  "const message = `Hello Admin, I have paid BDT ${category?.price} for the course \"${category?.name}\".\\n\\nTransaction ID: ${transactionId}\\n\\nMy Registration Number: ${localStorage.getItem('userNumber')}`;"
);

code = code.replace(
  /<span className="font-bold text-slate-700">Course<\/span>\s*<span className="text-slate-800 font-medium text-right ml-4">\{currentClass\.name\}<\/span>/g,
  '<span className="font-bold text-slate-700">Course</span>\n                     <span className="text-slate-800 font-medium text-right ml-4">{category?.name}</span>'
);

code = code.replace(
  /<span className="font-bold text-slate-700">Amount<\/span>\s*<span className="font-extrabold text-2xl text-emerald-600">BDT \{currentClass\.price\}<\/span>/g,
  '<span className="font-bold text-slate-700">Amount</span>\n                     <span className="font-extrabold text-2xl text-emerald-600">BDT {category?.price}</span>'
);

fs.writeFileSync('src/App.tsx', code);
