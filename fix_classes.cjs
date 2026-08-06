const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const pythonClasses = `  // Python for Data Science
  { id: 'p1', categoryId: 'cat-python', youtubeUrl: 'https://www.youtube.com/watch?v=kqtD5dpn9C8', videoId: 'kqtD5dpn9C8', name: 'Python for Beginners - Full Course', description: 'Introduction to Python programming language.', duration: 60, completed: false, order: 1, year: '2026', tags: ['Python', 'Beginner'] },
  { id: 'p2', categoryId: 'cat-python', youtubeUrl: 'https://www.youtube.com/watch?v=r-uOLxNrNk8', videoId: 'r-uOLxNrNk8', name: 'Data Analysis with Pandas', description: 'Mastering data manipulation with Pandas library.', duration: 45, completed: false, order: 2, year: '2026', tags: ['Pandas', 'Data'] },
`;

if (!code.includes("categoryId: 'cat-python'")) {
  code = code.replace(/const DEFAULT_CLASSES: ClassItem\[\] = \[/, 'const DEFAULT_CLASSES: ClassItem[] = [\n' + pythonClasses);
}

fs.writeFileSync('src/App.tsx', code);
console.log("Python classes added.");
