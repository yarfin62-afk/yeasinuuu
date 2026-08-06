const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// The handleFileUpload I previously injected sets local state. Let's make it update the global `classes` state instead.
code = code.replace(/setAttachments\(prev => \[\.\.\.prev, \{ name: file\.name, url: URL\.createObjectURL\(file\) \}\]\);/, `
      // Update global class attachments
      const newAttachment = { name: file.name, url: URL.createObjectURL(file) };
      setAttachments(prev => [...prev, newAttachment]);
      
      // Update class data so it persists in the system
      const updatedClasses = classes.map((c: any) => 
        c.id === currentClass.id 
          ? { ...c, attachments: [...(c.attachments || []), newAttachment] }
          : c
      );
      setClasses(updatedClasses);
`);

// Also initialize attachments from the class data
code = code.replace(/const \[attachments, setAttachments\] = useState<\{name: string, url: string\}\[\]>\(\[\]\);/, `const [attachments, setAttachments] = useState<{name: string, url: string}[]>(currentClass.attachments || []);`);

fs.writeFileSync('src/App.tsx', code);
console.log("Class attachments persistence updated.");
