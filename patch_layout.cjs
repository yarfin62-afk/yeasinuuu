const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Fix CoursesView
code = code.replace(
  /<div className="h-full flex flex-col md:flex-row">/g,
  '<div className="flex flex-col md:flex-row min-h-full md:h-full">'
);
code = code.replace(
  /<div className="w-full md:w-80 bg-white border-r border-slate-200 flex flex-col flex-shrink-0">/g,
  '<div className="w-full md:w-80 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col flex-shrink-0">'
);

// ClassroomView fixes
// Move "Back to Courses" out of left sidebar and into the main container, or top of right side.
// Let's just fix the h-full issues first.
code = code.replace(
  /<motion\.div initial=\{\{ opacity: 0 \}\} animate=\{\{ opacity: 1 \}\} exit=\{\{ opacity: 0 \}\} className="h-full flex flex-col xl:flex-row">/g,
  '<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col xl:flex-row min-h-full xl:h-full">'
);

code = code.replace(
  /<div className="w-full xl:w-96 bg-white h-full flex flex-col flex-shrink-0 border-r border-slate-200">/g,
  '<div className="w-full xl:w-96 bg-white xl:h-full flex flex-col flex-shrink-0 border-t xl:border-t-0 xl:border-l border-slate-200 order-2 xl:order-1">'
);

code = code.replace(
  /<div className="flex-1 flex flex-col h-full bg-slate-50">/g,
  '<div className="flex-1 flex flex-col xl:h-full bg-slate-50 order-1 xl:order-2">'
);

// We should move the Back button to the top of the video on mobile.
// It's currently in the Left side:
// <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col gap-2">
//    <button onClick={onBack} className="text-slate-500 hover:text-indigo-600 font-bold transition-colors self-start mb-2">
//      ← Back to Courses
//    </button>
//    <h3 className="font-bold text-slate-900">{category?.name} - Classes</h3>
// </div>
// Let's replace the whole block and put the back button in the Right side instead, or leave it in the Left side but it will be at the bottom on mobile.
// Let's add a back button to the top of the Right side just in case, visible only on mobile (xl:hidden)
code = code.replace(
  /<div className="flex-1 flex flex-col xl:h-full bg-slate-50 order-1 xl:order-2">\s*\{\!hasPurchased \? \(/g,
  `<div className="flex-1 flex flex-col xl:h-full bg-slate-50 order-1 xl:order-2">
        <div className="xl:hidden p-4 bg-white border-b border-slate-200 flex items-center">
           <button onClick={onBack} className="text-slate-500 hover:text-indigo-600 font-bold transition-colors">
              ← Back to Courses
           </button>
        </div>
        {!hasPurchased ? (`
);

// Hide the back button in the left sidebar on mobile
code = code.replace(
  /<button onClick=\{onBack\} className="text-slate-500 hover:text-indigo-600 font-bold transition-colors self-start mb-2">/g,
  '<button onClick={onBack} className="hidden xl:block text-slate-500 hover:text-indigo-600 font-bold transition-colors self-start mb-2">'
);


fs.writeFileSync('src/App.tsx', code);
