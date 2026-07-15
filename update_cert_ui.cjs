const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

const newCertUI = `
        {showCertificate && (() => {
          return (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white rounded-xl w-full max-w-4xl shadow-2xl relative overflow-hidden"
              >
                <button 
                  onClick={() => setShowCertificate(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 bg-slate-100 p-2 rounded-full z-20"
                >
                  ✕
                </button>
                
                <div className="p-8 md:p-12 border-[12px] md:border-[20px] border-slate-900 bg-amber-50/30 w-full text-center relative overflow-hidden min-h-[500px] flex flex-col items-center justify-center">
                  {/* Decorative elements */}
                  <div className="absolute top-0 left-0 w-32 h-32 border-b-[8px] border-r-[8px] border-indigo-900 rounded-br-full opacity-10"></div>
                  <div className="absolute bottom-0 right-0 w-32 h-32 border-t-[8px] border-l-[8px] border-indigo-900 rounded-tl-full opacity-10"></div>
                  
                  <Award className="w-16 h-16 text-indigo-600 mb-6" />
                  <h2 className="text-3xl md:text-5xl font-serif text-slate-900 font-extrabold uppercase tracking-widest mb-2">Certificate</h2>
                  <h3 className="text-lg md:text-xl font-serif text-slate-600 uppercase tracking-widest mb-8">of Completion</h3>
                  
                  <p className="text-xs md:text-sm text-slate-500 uppercase tracking-widest mb-4">This is proudly presented to</p>
                  <h1 className="text-2xl md:text-4xl font-serif text-indigo-900 font-bold mb-4 border-b-2 border-indigo-200 pb-2 inline-block px-12">{certificateData?.userName || userName}</h1>
                  
                  <p className="text-xs md:text-sm text-slate-500 uppercase tracking-widest mb-4 mt-6">For successfully completing the course</p>
                  <h2 className="text-xl md:text-2xl font-serif text-slate-800 font-bold mb-12 max-w-2xl">{certificateData?.courseName || "The Complete Masterclass"}</h2>
                  
                  <div className="flex flex-col md:flex-row justify-between items-center md:items-end w-full px-4 md:px-12 mt-8 gap-8 md:gap-0">
                     <div className="text-center border-t border-slate-300 pt-2 w-48 order-2 md:order-1">
                       <p className="font-serif text-slate-800 font-bold">{certificateData?.date || new Date().toLocaleDateString()}</p>
                       <p className="text-xs text-slate-500 uppercase mt-1">Date</p>
                     </div>
                     <div className="w-24 h-24 rounded-full border-4 border-yellow-500 flex items-center justify-center relative order-1 md:order-2 shadow-lg">
                        <div className="absolute inset-0 bg-yellow-50 rounded-full opacity-90"></div>
                        <Award className="text-yellow-600 w-10 h-10 relative z-10" />
                     </div>
                     <div className="text-center border-t border-slate-300 pt-2 w-48 order-3">
                       <p className="font-serif text-slate-800 font-bold italic text-lg">{creatorName || 'Instructor'}</p>
                       <p className="text-xs text-slate-500 uppercase mt-1">Authorized Signature</p>
                     </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })}`;

// Replace the old certificate block
const startIndex = code.indexOf('{/* Certificate Modal */}');
const endIndex = code.indexOf('</AnimatePresence>', startIndex) + '</AnimatePresence>'.length;
if (startIndex !== -1 && endIndex !== -1) {
  code = code.substring(0, startIndex) + '{/* Certificate Modal */}\n      <AnimatePresence>\n' + newCertUI + '\n      </AnimatePresence>' + code.substring(endIndex);
  fs.writeFileSync('src/App.tsx', code);
  console.log('Certificate UI updated.');
} else {
  console.log('Could not find Certificate Modal block');
}
