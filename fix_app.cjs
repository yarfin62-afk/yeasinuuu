const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  /const \[paymentSent, setPaymentSent\] = useState\(false\);\s*\|\| !isPaid \|\| purchasedClasses\.includes\(currentClass\.id\);/g,
  "const [paymentSent, setPaymentSent] = useState(false);\n  const isPaid = category?.price > 0;\n  const hasPurchased = isAdmin || !isPaid || purchasedClasses.includes(category?.id);"
);

// We need to fix any other syntax errors.
// "tmp_classroom.tsx(252,1): error TS1005: '}' expected."
// Wait, the tsc output said tmp_classroom.tsx has errors, not App.tsx, except for line 1831!
// src/App.tsx(1831,3): error TS1109: Expression expected.
fs.writeFileSync('src/App.tsx', code);
