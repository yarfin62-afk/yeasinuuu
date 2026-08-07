const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const manageCoursesUI = `
      {/* Manage Courses Settings */}
      <div className="bg-white/90 border border-slate-200/80 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-500/10 text-rose-600 rounded-2xl border border-rose-500/20">
            <Trash2 size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Manage Course Visibility</h2>
            <p className="text-xs text-slate-500">Delete courses from your account. Deleted courses cannot be recovered.</p>
          </div>
        </div>
        
        <div className="space-y-3">
          {categories.filter((cat: any) => !(deletedCourses || []).includes(cat.id)).map((cat: any) => (
            <div key={cat.id} className="flex justify-between items-center p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
              <div className="flex items-center gap-3">
                <img src={cat.bannerUrl} alt="" className="w-10 h-10 rounded-xl object-cover" />
                <h4 className="font-bold text-sm text-slate-800 line-clamp-1">{cat.name}</h4>
              </div>
              <button
                onClick={() => {
                  if(confirm(\`Are you sure you want to permanently delete "\${cat.name}"?\`)) {
                    const newDeleted = [...(deletedCourses || []), cat.id];
                    setDeletedCourses(newDeleted);
                    localStorage.setItem('deletedCourses', JSON.stringify(newDeleted));
                    
                    const newCats = categories.filter((c: any) => c.id !== cat.id);
                    const newCls = classes.filter((c: any) => c.categoryId !== cat.id);
                    setCategories(newCats);
                    setClasses(newCls);
                    localStorage.setItem('categories', JSON.stringify(newCats));
                    localStorage.setItem('classes', JSON.stringify(newCls));
                  }
                }}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors"
                title="Delete Course"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          
          {categories.length === 0 && (
            <p className="text-sm text-slate-400 font-medium py-4 text-center">No active courses found.</p>
          )}
        </div>
      </div>
`;

code = code.replace(/<div className="bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xl text-white">/, manageCoursesUI + '\n      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xl text-white">');

fs.writeFileSync('src/App.tsx', code);
console.log("Manage Courses UI added to ProfileView.");
