const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const str1 = `    localStorage.setItem('classes', JSON.stringify(newCls));
    
    // Explicitly sync to firestore to prevent reversion
    if (userNumber && isSyncInitialized) {
      const payload: any = { userName, userNumber, todos, clients, purchasedClasses, completedClasses, categories: newCats, classes: newCls };
      if (isAdmin) {
        payload.adminSettings = adminSettings || { whatsappNumber: "", bankAccount: "" };
        saveWorkspace(ADMIN_NUMBER, payload);
      }
      saveWorkspace(userNumber, payload);
    }`;

const replace1 = `    localStorage.setItem('classes', JSON.stringify(newCls));`;

code = code.replace(str1, replace1);

const str2 = `    localStorage.setItem('classes', JSON.stringify(updated));
    
    // Explicitly sync to firestore to prevent reversion
    if (userNumber && isSyncInitialized) {
      const payload: any = { userName, userNumber, todos, clients, purchasedClasses, completedClasses, categories, classes: updated };
      if (isAdmin) {
        payload.adminSettings = adminSettings || { whatsappNumber: "", bankAccount: "" };
        saveWorkspace(ADMIN_NUMBER, payload);
      }
      saveWorkspace(userNumber, payload);
    }`;

const replace2 = `    localStorage.setItem('classes', JSON.stringify(updated));`;

code = code.replace(str2, replace2);

fs.writeFileSync('src/App.tsx', code);
console.log("Reverted explicit firestore sync code");
