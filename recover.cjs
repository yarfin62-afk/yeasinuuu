const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');
const badStr = "const isPaid = category?.price > 0;\n  const hasPurchased = isAdmin || !isPaid || purchasedClasses.includes(category?.id);";
let recovered = code.split(badStr).join('');
fs.writeFileSync('src/App.tsx.recovered', recovered);
console.log("Original length:", code.length);
console.log("Recovered length:", recovered.length);
