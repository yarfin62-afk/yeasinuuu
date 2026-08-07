const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Add courseFilter state
code = code.replace(/const \[searchQuery, setSearchQuery\] = useState\(''\);/, `const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState<'all' | 'professional' | 'academic'>('all');`);

// 2. Add courseType field to new course form
code = code.replace(/const \[newCatDesc, setNewCatDesc\] = useState\(''\);/, `const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatType, setNewCatType] = useState<'professional' | 'academic'>('professional');`);

// 3. Include newCatType in addCategory
code = code.replace(/bannerUrl: newCatBanner \|\| PRESET_BANNERS\[Math\.floor\(Math\.random\(\) \* PRESET_BANNERS\.length\)\].url,/, `bannerUrl: newCatBanner || PRESET_BANNERS[Math.floor(Math.random() * PRESET_BANNERS.length)].url,
      type: newCatType,`);

// 4. Reset newCatType
code = code.replace(/setNewCatDesc\(''\);/, `setNewCatDesc('');
    setNewCatType('professional');`);

// 5. Update filteredCategories logic
code = code.replace(/const filteredCategories = categories\.filter\(\(cat: any\) => \n\s*\(cat\?\.name \|\| ''\)\.toLowerCase\(\)\.includes\(searchQuery\.toLowerCase\(\)\) \|\|\n\s*\(cat\?\.description && cat\.description\.toLowerCase\(\)\.includes\(searchQuery\.toLowerCase\(\)\)\)\n\s*\);/, `
  const filteredCategories = categories.filter((cat: any) => {
    const matchesSearch = (cat?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (cat?.description && cat.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const catType = cat.type || 'professional'; // Fallback for old ones
    const matchesFilter = courseFilter === 'all' || catType === courseFilter;
    return matchesSearch && matchesFilter;
  });`);

// 6. Add Filter UI next to Search Bar in catalog view
const searchBarRegex = /\{\/\* Search Bar \*\/\}\n\s*<div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">[\s\S]*?<\/div>/;
const searchBarMatch = code.match(searchBarRegex);
if(searchBarMatch) {
  const newUI = `
            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
                <Search size={20} className="text-slate-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search courses by name or topic..."
                  className="w-full bg-transparent text-sm font-medium text-slate-700 focus:outline-none placeholder-slate-400"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-xs font-bold text-slate-400 hover:text-slate-600 px-2 py-1 bg-slate-100 rounded-md">
                    Clear
                  </button>
                )}
              </div>
              <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex gap-1 items-center md:w-auto w-full overflow-x-auto">
                <button 
                  onClick={() => setCourseFilter('all')}
                  className={\`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap \${courseFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-transparent text-slate-500 hover:bg-slate-100'}\`}
                >
                  All
                </button>
                <button 
                  onClick={() => setCourseFilter('academic')}
                  className={\`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap \${courseFilter === 'academic' ? 'bg-indigo-600 text-white' : 'bg-transparent text-slate-500 hover:bg-slate-100'}\`}
                >
                  Academic
                </button>
                <button 
                  onClick={() => setCourseFilter('professional')}
                  className={\`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap \${courseFilter === 'professional' ? 'bg-emerald-600 text-white' : 'bg-transparent text-slate-500 hover:bg-slate-100'}\`}
                >
                  Professional
                </button>
              </div>
            </div>`;
  code = code.replace(searchBarMatch[0], newUI);
}

// 7. Add type selector to Add Course form
const descFieldRegex = /<div>\n\s*<label className="block text-xs font-bold text-slate-700 mb-2">\n\s*Course Description/;
const typeSelector = `<div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Course Type
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setNewCatType('professional')}
                      className={\`flex-1 py-3 px-4 rounded-xl border-2 text-xs font-bold transition-all \${newCatType === 'professional' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'}\`}
                    >
                      Professional
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewCatType('academic')}
                      className={\`flex-1 py-3 px-4 rounded-xl border-2 text-xs font-bold transition-all \${newCatType === 'academic' ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'}\`}
                    >
                      Academic
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Course Description`;
code = code.replace(descFieldRegex, typeSelector);

// 8. Update DEFAULT_CATEGORIES to have type: 'academic' for the ones I just added.
code = code.replace(/name: 'HSC ICT Complete Prep 💻',([\s\S]*?)price: 0,/, "name: 'HSC ICT Complete Prep 💻',$1price: 0,\n    type: 'academic',");
code = code.replace(/name: 'HSC Bangla 1st & 2nd Paper 📖',([\s\S]*?)price: 0,/, "name: 'HSC Bangla 1st & 2nd Paper 📖',$1price: 0,\n    type: 'academic',");
code = code.replace(/name: 'HSC English Grammar & Comp 📝',([\s\S]*?)price: 49,/, "name: 'HSC English Grammar & Comp 📝',$1price: 49,\n    type: 'academic',");
code = code.replace(/name: 'Accounting Principles 📊',([\s\S]*?)price: 49,/, "name: 'Accounting Principles 📊',$1price: 49,\n    type: 'academic',");
code = code.replace(/name: 'Finance & Banking 🏦',([\s\S]*?)price: 49,/, "name: 'Finance & Banking 🏦',$1price: 49,\n    type: 'academic',");
code = code.replace(/name: 'Business Organization 🏢',([\s\S]*?)price: 49,/, "name: 'Business Organization 🏢',$1price: 49,\n    type: 'academic',");
code = code.replace(/name: 'Economics Theory 📉',([\s\S]*?)price: 49,/, "name: 'Economics Theory 📉',$1price: 49,\n    type: 'academic',");

fs.writeFileSync('src/App.tsx', code);
console.log("Academic filter and type selection added.");
