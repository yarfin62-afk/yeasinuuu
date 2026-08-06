const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const startStr = `<div className="relative pt-10 pb-16 overflow-hidden rounded-3xl bg-slate-900/40 border border-slate-800/80 px-4 md:px-12 flex flex-col items-center">\n          <div className="zigzag-path"></div>\n          \n          {/* Main vertical connector line */}\n          <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-indigo-900/50 -translate-x-1/2 z-0 hidden md:block"></div>`;

const endStr = `<div>\n                      <div className="flex justify-between items-start mb-4">`;

const startIndex = code.indexOf(startStr);
const endIndex = code.indexOf(endStr);

if (startIndex === -1 || endIndex === -1) {
  console.log("Could not find boundaries", startIndex, endIndex);
  process.exit(1);
}

const replacement = `<div className="relative pt-10 pb-16 overflow-hidden rounded-3xl bg-slate-900/40 border border-slate-800/80 px-4 md:px-12 flex flex-col items-center">
          <div className="zigzag-path"></div>

          <div className="relative z-10 w-full max-w-xl flex flex-col gap-12">
            <AnimatePresence>
              {categories.map((cat: any, index: number) => {
                const catClasses = classes.filter((c: any) => c.categoryId === cat.id);
                const completedCatCount = catClasses.filter((c: any) => completedClasses.includes(c.id)).length;
                const isAllCompleted = catClasses.length > 0 && completedCatCount === catClasses.length;

                return (
                  <div key={cat.id} className="zigzag-item relative w-full" style={{ animationDelay: \`\${index * 0.15}s\` }}>
                    
                    {/* SVG Connector Line to the next node */}
                    {index < categories.length - 1 && (
                      <svg className="absolute left-1/2 top-full w-full h-12 overflow-visible z-0 hidden md:block pointer-events-none" style={{ transform: 'translateX(-50%)' }}>
                        <line 
                          x1="50%" 
                          y1="0" 
                          x2={index % 2 === 0 ? "calc(50% - 60px)" : "calc(50% + 60px)"} 
                          y2="48" 
                          stroke="#6366F1" 
                          strokeWidth="2" 
                          strokeDasharray="5 5"
                          className="opacity-50"
                        />
                      </svg>
                    )}

                    <motion.div 
                      layout
                      className="relative bg-slate-900/90 rounded-3xl p-6 border border-slate-700/80 shadow-2xl backdrop-blur-xl flex flex-col w-full"
                    >
                      {/* Top Node connector dot */}
                      <div className="absolute w-4 h-4 rounded-full bg-indigo-500 border-4 border-slate-900 shadow-[0_0_15px_rgba(99,102,241,0.6)] z-20 hidden md:block"
                        style={{ left: '50%', transform: 'translate(-50%, -50%)', top: '0' }}
                      ></div>
                      
                      {/* Bottom Node connector dot */}
                      {index < categories.length - 1 && (
                        <div className="absolute w-4 h-4 rounded-full bg-indigo-500 border-4 border-slate-900 z-20 hidden md:block"
                          style={{ left: '50%', transform: 'translate(-50%, 50%)', bottom: '0' }}
                        ></div>
                      )}

                      `;

const newCode = code.substring(0, startIndex) + replacement + code.substring(endIndex);
fs.writeFileSync('src/App.tsx', newCode);
console.log("App patched successfully");
