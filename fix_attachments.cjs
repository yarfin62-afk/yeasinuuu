const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const attachmentState = `  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<{content: string}[]>([]);
  const [attachments, setAttachments] = useState<{name: string, url: string}[]>([]);
  
  const handleFileUpload = (e: any) => {
    const file = e.target.files[0];
    if(file) {
      setAttachments(prev => [...prev, { name: file.name, url: URL.createObjectURL(file) }]);
    }
  };`;

code = code.replace(/const \[note, setNote\] = useState\(''\);\n  const \[notes, setNotes\] = useState<\{content: string\}\[\]>\(\[\]\);/, attachmentState);

const addAttachmentUI = `
                      <div className="mt-8 border-t border-slate-200/80 pt-8">
                        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                          <BookOpen size={16} className="text-indigo-600" /> Lesson Attachments
                        </h3>
                        <div className="flex flex-col gap-3">
                          {attachments.map((file, idx) => (
                            <a key={idx} href={file.url} download={file.name} className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors">
                              <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
                                <HardDrive size={18} />
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-bold text-slate-900 line-clamp-1">{file.name}</p>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Document</p>
                              </div>
                              <Download size={16} className="text-slate-400" />
                            </a>
                          ))}
                          
                          <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group mt-2">
                            <input type="file" className="hidden" onChange={handleFileUpload} />
                            <div className="w-12 h-12 bg-white shadow-sm rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                              <span className="text-indigo-600 text-xl font-bold">+</span>
                            </div>
                            <p className="text-sm font-bold text-slate-700">Upload Attachment</p>
                            <p className="text-xs text-slate-500 mt-1">PDF, Word, or Images</p>
                          </label>
                        </div>
                      </div>
`;

// Inject below the Notes section
code = code.replace(/\{\/\* Personal Notes \*\/\}/, addAttachmentUI + '\n                      {/* Personal Notes */}');

fs.writeFileSync('src/App.tsx', code);
console.log("Attachments added.");
