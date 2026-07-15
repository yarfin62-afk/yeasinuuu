const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Replace the CoursesView implementation
let parts = code.split(/function CoursesView\([^)]+\)\s*\{/);
let before = parts[0];
let after = parts[1];
let innerEnd = after.indexOf('function DownloadsView');
let newCoursesView = `
  const [newCatName, setNewCatName] = useState('');
  const [newCatPrice, setNewCatPrice] = useState('');
  const [newCatBanner, setNewCatBanner] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [selectedCatId, setSelectedCatId] = useState(categories.length > 0 ? categories[0].id : null);
  
  const [url, setUrl] = useState('');
  const [className, setClassName] = useState('');
  const [classDesc, setClassDesc] = useState('');
  const [classDuration, setClassDuration] = useState('');
  const [classTags, setClassTags] = useState('');
  const [classYear, setClassYear] = useState('');
  
  const selectedCat = categories.find((c: any) => c.id === selectedCatId);
  const catClasses = selectedCat ? classes.filter((c: any) => c.categoryId === selectedCat.id).sort((a: any,b: any) => a.order - b.order) : [];

  const isCoursePaid = selectedCat?.price > 0;
  const hasPurchasedCourse = isAdmin || !isCoursePaid || purchasedClasses.includes(selectedCat?.id);

  // Buy course state
  const [transactionId, setTransactionId] = useState('');
  const [paymentSent, setPaymentSent] = useState(false);

  const addCategory = () => {
    if (!newCatName.trim()) return;
    const newId = generateId();
    setCategories([...categories, { 
      id: newId, 
      name: newCatName,
      price: newCatPrice ? parseFloat(newCatPrice) : 0,
      bannerUrl: newCatBanner,
      description: newCatDesc
    }]);
    setNewCatName('');
    setNewCatPrice('');
    setNewCatBanner('');
    setNewCatDesc('');
    setSelectedCatId(newId);
  };

  const removeCategory = (e: any, id: string) => {
    e.stopPropagation();
    const newCats = categories.filter((c: any) => c.id !== id);
    setCategories(newCats);
    setClasses(classes.filter((c: any) => c.categoryId !== id));
    if (selectedCatId === id) setSelectedCatId(newCats.length > 0 ? newCats[0].id : null);
  };

  const addClass = async () => {
    if (!url) { alert("Please provide at least a YouTube URL."); return; }
    const videoId = extractVideoId(url);
    if (!videoId) { alert("Invalid YouTube URL."); return; }
    if (!selectedCatId) return;

    const maxOrder = catClasses.length > 0 ? Math.max(...catClasses.map((c: any) => c.order || 0)) : 0;
    
    const parsedTags = classTags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);

    const newClass: ClassItem = {
      id: generateId(),
      categoryId: selectedCatId,
      youtubeUrl: url,
      videoId,
      name: className || 'Untitled Class',
      description: classDesc || 'No description provided.',
      duration: parseInt(classDuration) || 10,
      completed: false,
      order: maxOrder + 1,
      tags: parsedTags.length > 0 ? parsedTags : ['General'],
      year: classYear.trim() || '2026'
    };
    
    setClasses([...classes, newClass]);
    setUrl(''); setClassName(''); setClassDesc(''); setClassDuration(''); setClassTags(''); setClassYear('');
  };

  const toggleComplete = (id: string) => {
    setClasses(classes.map((c: any) => c.id === id ? { ...c, completed: !c.completed } : c));
  };

  const removeClass = (id: string) => {
    setClasses(classes.filter((c: any) => c.id !== id));
  };

  const handleBuy = () => {
    if (!transactionId.trim()) {
      alert("Please enter a transaction ID first.");
      return;
    }
    const message = \`Hello Admin, I have paid BDT \${selectedCat.price} for the course "\${selectedCat.name}".\\n\\nTransaction ID: \${transactionId}\\n\\nMy Registration Number: \${localStorage.getItem('userNumber')}\`;
    const whatsappUrl = \`https://wa.me/\${adminSettings?.whatsappNumber || ''}?text=\${encodeURIComponent(message)}\`;
    window.open(whatsappUrl, '_blank');
    setPaymentSent(true);
  };

  return (
    <div className="h-full flex flex-col md:flex-row">
      {/* Left: Categories List */}
      <div className="w-full md:w-80 bg-white border-r border-slate-200 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="font-bold text-slate-800 text-lg">Available Courses</h2>
        </div>
        <div className="p-4 space-y-2 flex-1 overflow-y-auto">
          {categories.map((cat: any) => (
            <div 
              key={cat.id} 
              onClick={() => { setSelectedCatId(cat.id); setPaymentSent(false); setTransactionId(''); }}
              className={\`p-3 rounded-xl cursor-pointer flex justify-between items-center transition-colors border \${
                selectedCatId === cat.id ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-transparent hover:bg-slate-50'
              }\`}
            >
              <div className="flex flex-col overflow-hidden">
                <span className={\`font-bold text-sm truncate \${selectedCatId === cat.id ? 'text-indigo-700' : 'text-slate-700'}\`}>
                  {cat.name}
                </span>
                {cat.price > 0 ? (
                   <span className="text-[10px] font-bold text-emerald-600">BDT {cat.price}</span>
                ) : (
                   <span className="text-[10px] font-bold text-slate-400">FREE</span>
                )}
              </div>
              {isAdmin && (
                <button 
                  onClick={(e) => removeCategory(e, cat.id)}
                  className="text-slate-300 hover:text-red-500 transition-colors p-1"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
          {categories.length === 0 && (
            <div className="text-sm text-slate-500 text-center py-4">No courses yet.</div>
          )}
        </div>
        {isAdmin && (
          <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2">
             <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Add New Course</h3>
             <input 
                type="text" 
                value={newCatName} 
                onChange={e => setNewCatName(e.target.value)}
                placeholder="Course Name"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
             />
             <input 
                type="number" 
                value={newCatPrice} 
                onChange={e => setNewCatPrice(e.target.value)}
                placeholder="Price (0 for free)"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
             />
             <input 
                type="text" 
                value={newCatBanner} 
                onChange={e => setNewCatBanner(e.target.value)}
                placeholder="Banner Image URL"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
             />
             <textarea 
                value={newCatDesc} 
                onChange={e => setNewCatDesc(e.target.value)}
                placeholder="Course Description"
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
             />
             <button 
                onClick={addCategory}
                disabled={!newCatName.trim()}
                className="w-full bg-indigo-600 text-white p-2 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                <Plus size={16} /> Create Course
              </button>
          </div>
        )}
      </div>

      {/* Right: Course Details & Classes */}
      <div className="flex-1 bg-slate-50 p-4 md:p-8 overflow-y-auto">
        {selectedCat ? (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex flex-col">
              {selectedCat.bannerUrl && (
                <div className="w-full h-48 md:h-64 overflow-hidden relative bg-slate-800">
                  <img src={selectedCat.bannerUrl} alt={selectedCat.name} className="w-full h-full object-cover opacity-90" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-6 md:p-8">
                     <div>
                       <h1 className="text-3xl font-extrabold text-white tracking-tight">{selectedCat.name}</h1>
                       <p className="text-white/80 font-medium mt-1">{catClasses.length} total classes</p>
                     </div>
                  </div>
                </div>
              )}
              <div className="p-6 md:p-8 flex justify-between items-start md:items-center flex-col md:flex-row gap-4">
                {!selectedCat.bannerUrl && (
                   <div>
                     <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">{selectedCat.name}</h1>
                     <p className="text-slate-500 font-medium mt-1">{catClasses.length} total classes</p>
                   </div>
                )}
                {selectedCat.description && (
                  <p className="text-slate-600 max-w-xl text-sm leading-relaxed">{selectedCat.description}</p>
                )}
                <div className="flex items-center gap-3">
                   {isCoursePaid && !hasPurchasedCourse && (
                     <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl border border-indigo-100 font-bold">
                       Price: BDT {selectedCat.price}
                     </div>
                   )}
                   {!hasPurchasedCourse && (
                     <span className="bg-amber-100 text-amber-800 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider">Locked</span>
                   )}
                </div>
              </div>
            </div>

            {!hasPurchasedCourse && (
               <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                  <h2 className="text-2xl font-bold text-slate-800 mb-4">Unlock this Course</h2>
                  <p className="text-slate-500 mb-6 max-w-xl">To get access to all the video classes in this course, please complete the payment and send the transaction ID to the admin.</p>
                  
                  <div className="max-w-md space-y-4">
                    {adminSettings?.bankAccount && (
                      <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                        <p className="text-xs text-indigo-500 font-bold uppercase mb-1">Send money to</p>
                        <p className="font-mono text-indigo-900 font-bold">{adminSettings.bankAccount}</p>
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Transaction ID</label>
                      <input 
                        type="text"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="Enter bKash/Nagad/Rocket TrxID"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                      />
                    </div>
                    <button 
                      onClick={handleBuy}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-colors shadow-sm flex justify-center items-center gap-2"
                    >
                      Send to WhatsApp
                    </button>
                    {paymentSent && (
                      <p className="text-sm text-emerald-600 text-center font-bold mt-4 p-3 bg-emerald-50 rounded-lg">
                        Payment info sent! Please wait for admin confirmation.
                      </p>
                    )}
                  </div>
               </div>
            )}

            {isAdmin && (
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 space-y-4">
                <h2 className="text-xl font-bold text-slate-800">Add New Video Lesson</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <input 
                    type="text" 
                    value={url} 
                    onChange={e => setUrl(e.target.value)}
                    placeholder="YouTube URL"
                    className="md:col-span-2 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-mono"
                  />
                  <input 
                    type="text" 
                    value={className} 
                    onChange={e => setClassName(e.target.value)}
                    placeholder="Lesson Name"
                    className="px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                  <input 
                    type="number" 
                    value={classDuration} 
                    onChange={e => setClassDuration(e.target.value)}
                    placeholder="Mins"
                    className="px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input 
                    type="text" 
                    value={classTags} 
                    onChange={e => setClassTags(e.target.value)}
                    placeholder="Lesson Tags (comma-separated)"
                    className="px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                  <input 
                    type="text" 
                    value={classYear} 
                    onChange={e => setClassYear(e.target.value)}
                    placeholder="Year / Session"
                    className="px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                  />
                  <button 
                    onClick={addClass}
                    disabled={!url || !className}
                    className="bg-indigo-600 disabled:bg-indigo-300 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus size={18} /> Add Lesson
                  </button>
                </div>
                <textarea 
                  value={classDesc} 
                  onChange={e => setClassDesc(e.target.value)}
                  placeholder="Lesson Description..."
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm"
                />
              </div>
            )}

            <div className="space-y-3">
              <div className="flex justify-between items-center py-2">
                 <h2 className="text-xl font-bold text-slate-800">Course Content</h2>
                 {hasPurchasedCourse && (
                   <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">Access Granted</span>
                 )}
              </div>
              
              {catClasses.map((c: any, index: number) => {
                const isCompleted = completedClasses.includes(c.id);

                return (
                <motion.div 
                  key={c.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={\`bg-white rounded-2xl p-4 shadow-sm border flex flex-col sm:flex-row gap-4 sm:items-center transition-all \${isCompleted ? 'opacity-70 border-slate-100' : 'border-indigo-100 hover:shadow-md'}\`}
                >
                  <div 
                    className={\`w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center font-bold transition-colors \${hasPurchasedCourse ? 'bg-slate-50 text-slate-400 cursor-pointer hover:bg-indigo-50 hover:text-indigo-600' : 'bg-slate-100 text-slate-300'}\`}
                    onClick={() => {
                      if (hasPurchasedCourse) onPlay(c.id);
                    }}
                  >
                     {isCompleted ? <CheckCircle2 className="text-green-500" /> : <PlayCircle />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 mb-1 flex items-center gap-2 flex-wrap">
                      <span>Lesson {index + 1} • {c.duration} mins</span>
                      {c.year && (
                        <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                          Year: {c.year}
                        </span>
                      )}
                    </div>
                    <h3 className={\`text-base font-semibold leading-tight truncate \${isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'}\`}>
                      {c.name}
                    </h3>
                    {c.tags && c.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {c.tags.map((tag: string, tIdx: number) => (
                          <span 
                            key={tIdx} 
                            className="text-[9px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500 px-2 py-0.5 rounded-lg border border-slate-200/40 select-none"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 pr-2">
                    {!hasPurchasedCourse ? (
                      <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                        Locked
                      </span>
                    ) : isCompleted ? (
                      <span className="text-[10px] font-bold text-green-500 px-3 py-1 bg-green-50 rounded-lg">COMPLETE</span>
                    ) : isAdmin ? (
                      <button 
                        onClick={() => toggleComplete(c.id)}
                        className="text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-lg transition-colors"
                      >
                        Mark Done
                      </button>
                    ) : (
                      <button 
                        onClick={() => onPlay(c.id)}
                        className="text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg transition-colors"
                      >
                        Play
                      </button>
                    )}
                    {isAdmin && (
                      <button 
                        onClick={() => removeClass(c.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors p-2"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </motion.div>
              )})}
              {catClasses.length === 0 && (
                <div className="py-12 text-center text-slate-500 bg-white rounded-2xl border border-dashed border-slate-200">
                  No lessons added to this course yet.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 font-medium">
            Select or create a course to get started.
          </div>
        )}
      </div>
    </div>
  );
}
`;

fs.writeFileSync('src/App.tsx', before + 'function CoursesView({ categories, setCategories, classes, setClasses, purchasedClasses, completedClasses, isAdmin, adminSettings, onPlay }: any) {' + newCoursesView + after.substring(innerEnd));
