const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Remove Prominent Delete Button 1
code = code.replace(/\{\/\* Prominent Delete Button \*\/\}\s*<button\s*onClick=\{\(e\) => \{\s*e\.stopPropagation\(\);\s*setCourseToDelete\(cat\);\s*\}\}\s*title="Delete Course"\s*className="[^"]+"\s*>\s*<Trash2 size=\{14\} \/>\s*<\/button>/, '');

// Remove Delete Button 2 (Detail view)
code = code.replace(/<button\s*onClick=\{\(\) => setCourseToDelete\(cat\)\}\s*className="[^"]+"\s*title="Delete Course"\s*>\s*<Trash2 size=\{16\} \/>\s*<\/button>/, '');

// Remove Delete Button 3 (Header detail)
code = code.replace(/\{\/\* Prominent Red Delete Course Button \*\/\}\s*<button\s*onClick=\{\(\) => setCourseToDelete\(selectedCat\)\}\s*className="[^"]+"\s*>\s*<Trash2 size=\{15\} \/> Delete Course\s*<\/button>/, '');

// Add more categories
const newCategories = `const DEFAULT_CATEGORIES: Category[] = [
  { 
    id: 'cat-python', 
    name: 'Python for Data Science 🐍', 
    price: 0,
    bannerUrl: 'https://images.unsplash.com/photo-1526379095098-d400fd0bfce8?q=80&w=1200&auto=format&fit=crop',
    description: 'Master Python programming, Pandas, NumPy, and Data Visualization.'
  },
  { 
    id: 'cat-marketing', 
    name: 'Digital Marketing & Growth Masterclass 🚀', 
    price: 0,
    bannerUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop',
    description: 'Learn SEO, Social Media Marketing, Content Strategy, and PPC Advertising.'
  },
  { 
    id: 'cat-design', 
    name: 'UI/UX & Graphic Design Pro 🎨', 
    price: 49,
    bannerUrl: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1200&auto=format&fit=crop',
    description: 'Master Figma, Adobe XD, layout composition, and user experience principles.'
  },
  { 
    id: 'cat-business', 
    name: 'Entrepreneurship & Startup Strategy 💼', 
    price: 99,
    bannerUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32b7?q=80&w=1200&auto=format&fit=crop',
    description: 'Build your startup from ground up. Learn funding, scaling, and team management.'
  },
  { 
    id: 'cat-video', 
    name: 'Video Editing & Motion Graphics 🎬', 
    price: 79,
    bannerUrl: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop',
    description: 'Create cinematic videos using Premiere Pro and After Effects.'
  }
];`;

code = code.replace(/const DEFAULT_CATEGORIES: Category\[\] = \[[\s\S]*?\n\];/, newCategories);

const newBanners = `const PRESET_BANNERS = [
  { id: 'python', name: 'Python & Data', url: 'https://images.unsplash.com/photo-1526379095098-d400fd0bfce8?q=80&w=1200&auto=format&fit=crop' },
  { id: 'mkt', name: 'Digital Marketing', url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop' },
  { id: 'des', name: 'UI/UX Design', url: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1200&auto=format&fit=crop' },
  { id: 'ai', name: 'AI Engineering', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop' },
  { id: 'dev', name: 'Web Development', url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop' },
  { id: 'biz', name: 'Business Strategy', url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32b7?q=80&w=1200&auto=format&fit=crop' },
  { id: 'vid', name: 'Video Editing', url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop' }
];`;

code = code.replace(/const PRESET_BANNERS = \[[\s\S]*?\n\];/, newBanners);

fs.writeFileSync('src/App.tsx', code);
console.log("Deleted courses remove and categories updated.");
