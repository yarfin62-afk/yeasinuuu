const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Add MoreVertical to lucide imports
code = code.replace(/} from 'lucide-react';/, ', MoreVertical} from \'lucide-react\';');

// 2. Add openMenuId state
code = code.replace(/const \[viewMode, setViewMode\] = useState<'catalog' | 'detail'>\('catalog'\);/, "const [viewMode, setViewMode] = useState<'catalog' | 'detail'>('catalog');\n  const [openMenuId, setOpenMenuId] = useState<string | null>(null);");

// 3. Add course adding highlight logic
// When adding a course, we want it highlighted. Let's add `const [highlightedCourseId, setHighlightedCourseId] = useState<string | null>(null);`
code = code.replace(/const \[openMenuId, setOpenMenuId\] = useState<string \| null>\(null\);/, "const [openMenuId, setOpenMenuId] = useState<string | null>(null);\n  const [highlightedCourseId, setHighlightedCourseId] = useState<string | null>(null);");

// 4. Update addCategory to set highlightedCourseId and scroll or open menu if needed
code = code.replace(/setCategories\(updatedCats\);/, `setCategories(updatedCats);
    setHighlightedCourseId(newId);
    setTimeout(() => setHighlightedCourseId(null), 3000);`);

// 5. Add the three dot menu into the card
const threeDotMenu = `
                        {/* Three Dot Menu */}
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(openMenuId === cat.id ? null : cat.id);
                            }}
                            className="w-8 h-8 rounded-full bg-slate-900/40 hover:bg-slate-900/80 text-white flex items-center justify-center transition-all backdrop-blur-md cursor-pointer border border-white/20"
                          >
                            <MoreVertical size={16} />
                          </button>
                          
                          {/* Dropdown */}
                          <AnimatePresence>
                            {openMenuId === cat.id && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                className="absolute right-0 top-10 w-36 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50"
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCourseToDelete(cat);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer transition-colors"
                                >
                                  <Trash2 size={14} /> Delete Course
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
`;

code = code.replace(/<\/span>\s*<\/div>\s*\{\/\* Title & Info on Image \*\/\}/, `</span>
${threeDotMenu}
                      </div>

                      {/* Title & Info on Image */}`);

// Highlight style for the card
code = code.replace(/className="bg-white rounded-3xl border border-slate-200\/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group"/, `className={\`bg-white rounded-3xl border shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col overflow-hidden group \${highlightedCourseId === cat.id ? 'border-indigo-500 shadow-indigo-500/30 shadow-2xl scale-[1.02] ring-4 ring-indigo-500/20' : 'border-slate-200/80'}\`}`);

// 6. Highlight text input for Add Course so "nam ta dheka jay ok highlight thakbe" is also fulfilled there.
code = code.replace(/placeholder="e\.g\., UI\/UX Masterclass"/, `placeholder="Enter Course Name..."\n                    autoFocus`);

fs.writeFileSync('src/App.tsx', code);
console.log("Three dot menu added and highlighted course logic added.");
