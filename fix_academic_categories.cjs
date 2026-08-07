const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const newCategories = `const DEFAULT_CATEGORIES: Category[] = [
  { 
    id: 'cat-ict', 
    name: 'HSC ICT Complete Prep 💻', 
    price: 0,
    bannerUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop',
    description: 'Complete syllabus for HSC Information and Communication Technology.'
  },
  { 
    id: 'cat-bangla', 
    name: 'HSC Bangla 1st & 2nd Paper 📖', 
    price: 0,
    bannerUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1200&auto=format&fit=crop',
    description: 'Comprehensive guide to HSC Bangla literature and grammar.'
  },
  { 
    id: 'cat-english', 
    name: 'HSC English Grammar & Comp 📝', 
    price: 49,
    bannerUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1200&auto=format&fit=crop',
    description: 'Master English grammar, vocabulary, and composition for boards.'
  },
  { 
    id: 'cat-accounting', 
    name: 'Accounting Principles 📊', 
    price: 49,
    bannerUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=1200&auto=format&fit=crop',
    description: 'Clear concepts for HSC Accounting 1st and 2nd Paper.'
  },
  { 
    id: 'cat-finance', 
    name: 'Finance & Banking 🏦', 
    price: 49,
    bannerUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=1200&auto=format&fit=crop',
    description: 'Finance, Banking, and Insurance fundamentals.'
  },
  { 
    id: 'cat-business', 
    name: 'Business Organization 🏢', 
    price: 49,
    bannerUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200&auto=format&fit=crop',
    description: 'Business Organization and Management for Commerce students.'
  },
  { 
    id: 'cat-economics', 
    name: 'Economics Theory 📉', 
    price: 49,
    bannerUrl: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=1200&auto=format&fit=crop',
    description: 'Micro and Macro Economics for HSC.'
  }
];`;

code = code.replace(/const DEFAULT_CATEGORIES: Category\[\] = \[[\s\S]*?\n\];/, newCategories);

const newBanners = `const PRESET_BANNERS = [
  { id: 'ict', name: 'ICT & Tech', url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop' },
  { id: 'literature', name: 'Literature & Books', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1200&auto=format&fit=crop' },
  { id: 'english', name: 'English & Writing', url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1200&auto=format&fit=crop' },
  { id: 'accounting', name: 'Accounting & Numbers', url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=1200&auto=format&fit=crop' },
  { id: 'finance', name: 'Finance & Banking', url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=1200&auto=format&fit=crop' },
  { id: 'business', name: 'Business Org', url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200&auto=format&fit=crop' },
  { id: 'economics', name: 'Economics & Stats', url: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=1200&auto=format&fit=crop' },
  { id: 'science', name: 'Science & Lab', url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1200&auto=format&fit=crop' },
  { id: 'math', name: 'Mathematics', url: 'https://images.unsplash.com/photo-1509869175650-a1d97972541a?q=80&w=1200&auto=format&fit=crop' }
];`;

code = code.replace(/const PRESET_BANNERS = \[[\s\S]*?\n\];/, newBanners);

fs.writeFileSync('src/App.tsx', code);
console.log("Academic categories and preset banners added.");
