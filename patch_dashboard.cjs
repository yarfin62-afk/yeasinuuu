const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// The Dashboard currently calculates progress. Let's add a "Completed Courses" list.
// In DashboardView, find the stats grid, and add a section below it.
// We need to find: 
//         {/* Stats Grid */}
// Let's replace the whole DashboardView to add the certificate buttons per course.

const oldDashStart = code.indexOf('function DashboardView({ classes, categories, completedClasses');
const oldDashEnd = code.indexOf('// --- End DashboardView ---'); 
// wait, I don't have that comment.
// Let's just use string replace for the certificate button.

code = code.replace(
  /onClick=\{onViewCertificate\}/g,
  "onClick={() => onViewCertificate('SkillVault AI Masterclass')}"
);

// To add individual certificates, let's find the "Overall Progress" section and add a "Completed Courses" section if there are any.
//           {/* Overall Progress */}
code = code.replace(
  /\{\/\* Overall Progress \*\/\}/g,
  `{/* Completed Courses Certificates */}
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
                     <div key={cat.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50">
                       <span className="font-bold text-slate-700 truncate mr-2">{cat.name}</span>
                       <button onClick={() => onViewCertificate(cat.name)} className="text-sm font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 whitespace-nowrap">
                         <Award size={14} /> View
                       </button>
                     </div>
                   ))}
                 </div>
               </div>
             );
           }
           return null;
        })()}
        
        {/* Overall Progress */}`
);

fs.writeFileSync('src/App.tsx', code);
