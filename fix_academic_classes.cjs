const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const newClasses = `const DEFAULT_CLASSES: ClassItem[] = [
  // HSC ICT
  { id: 'ict1', categoryId: 'cat-ict', youtubeUrl: 'https://www.youtube.com/watch?v=1', videoId: '1', name: 'Chapter 1: Global Village & Virtual Reality', description: 'Introduction to ICT and Global Village concepts.', duration: 45, completed: false, order: 1, year: '2026', tags: ['ICT', 'Chapter 1'] },
  { id: 'ict2', categoryId: 'cat-ict', youtubeUrl: 'https://www.youtube.com/watch?v=2', videoId: '2', name: 'Chapter 2: Communication Systems & Networking', description: 'Data communication methods and network topologies.', duration: 55, completed: false, order: 2, year: '2026', tags: ['ICT', 'Networking'] },
  { id: 'ict3', categoryId: 'cat-ict', youtubeUrl: 'https://www.youtube.com/watch?v=3', videoId: '3', name: 'Chapter 3: Number Systems & Digital Devices', description: 'Binary, Octal, Hexadecimal conversions and Logic Gates.', duration: 60, completed: false, order: 3, year: '2026', tags: ['ICT', 'Logic Gates'] },

  // HSC Bangla
  { id: 'ban1', categoryId: 'cat-bangla', youtubeUrl: 'https://www.youtube.com/watch?v=4', videoId: '4', name: 'অপরিচিতা - রবীন্দ্রনাথ ঠাকুর', description: 'Oporichita by Rabindranath Tagore detailed explanation.', duration: 40, completed: false, order: 1, year: '2026', tags: ['Bangla 1st Paper', 'Prose'] },
  { id: 'ban2', categoryId: 'cat-bangla', youtubeUrl: 'https://www.youtube.com/watch?v=5', videoId: '5', name: 'বিলাসী - শরৎচন্দ্র চট্টোপাধ্যায়', description: 'Bilasi story analysis and questions.', duration: 35, completed: false, order: 2, year: '2026', tags: ['Bangla 1st Paper', 'Prose'] },
  
  // Accounting
  { id: 'acc1', categoryId: 'cat-accounting', youtubeUrl: 'https://www.youtube.com/watch?v=6', videoId: '6', name: 'হিসাববিজ্ঞান পরিচিতি', description: 'Introduction to Accounting.', duration: 50, completed: false, order: 1, year: '2026', tags: ['Accounting', 'Basic'] }
];`;

code = code.replace(/const DEFAULT_CLASSES: ClassItem\[\] = \[[\s\S]*?\n\];/, newClasses);

fs.writeFileSync('src/App.tsx', code);
console.log("Academic classes updated.");
