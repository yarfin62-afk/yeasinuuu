const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const coursesViewMatch = code.match(/function CoursesView\(\{[\s\S]*?const \[searchQuery, setSearchQuery\] = useState\(''\);/);
if (coursesViewMatch) {
  code = code.replace(coursesViewMatch[0], coursesViewMatch[0] + "\n  const [courseFilter, setCourseFilter] = useState<'all' | 'professional' | 'academic'>('all');");
} else {
  console.log("Could not find CoursesView searchQuery state");
}

code = code.replace(/interface Category \{[\s\S]*?\}/, `interface Category {
  id: string;
  name: string;
  price: number;
  bannerUrl: string;
  description?: string;
  type?: 'academic' | 'professional';
}`);

fs.writeFileSync('src/App.tsx', code);
console.log("Fixed courseFilter state in CoursesView and Category interface.");
