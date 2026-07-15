const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// I will just insert the "Completed Courses Certificates" before "Stats Grid"
const target = "{/* Stats Grid */}";
const replacement = `{/* Completed Courses Certificates */}
        {(() => {
           const completedCats = categories.filter((cat: any) => {
             const catClasses = classes.filter((c: any) => c.categoryId === cat.id);
             if (catClasses.length === 0) return false;
             return catClasses.every((c: any) => completedClasses.includes(c.id));
           });
           if (completedCats.length > 0) {
             return (
               <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-8">
                 <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                   <Award className="text-yellow-500" /> Your Certificates
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {completedCats.map((cat: any) => (
                     <div key={cat.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50 hover:bg-indigo-50/50 transition-colors">
                       <div className="flex items-center gap-3 min-w-0">
                         <div className="w-10 h-10 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center flex-shrink-0">
                           <Award size={18} />
                         </div>
                         <span className="font-bold text-slate-700 truncate">{cat.name}</span>
                       </div>
                       <button onClick={() => onViewCertificate(cat.name)} className="text-sm font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 whitespace-nowrap px-3 py-1.5 bg-indigo-100/50 rounded-lg">
                         <Award size={14} /> View Certificate
                       </button>
                     </div>
                   ))}
                 </div>
               </div>
             );
           }
           return null;
        })()}

      {/* Stats Grid */}`;

code = code.replace(target, replacement);
fs.writeFileSync('src/App.tsx', code);
