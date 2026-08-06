const fs = require('fs');
let code = fs.readFileSync('src/WorkflowView.tsx', 'utf8');

const courseProgressNodeStr = `
const CourseProgressNode = ({ data, isConnectable }: any) => {
  const { categories, classes, completedClasses, courseId } = data;
  
  let progress = 0;
  if (courseId && classes && completedClasses) {
    const courseClasses = classes.filter((c: any) => c.categoryId === courseId);
    if (courseClasses.length > 0) {
      const completedInCourse = courseClasses.filter((c: any) => completedClasses.includes(c.id)).length;
      progress = Math.round((completedInCourse / courseClasses.length) * 100);
    }
  }

  const category = categories?.find((c: any) => c.id === courseId);

  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={\`p-5 rounded-2xl border-2 shadow-lg min-w-[280px] bg-white transition-all \${progress === 100 ? 'border-emerald-500 shadow-emerald-500/20' : 'border-indigo-400'}\`}
    >
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} className="w-3 h-3 bg-indigo-500 border-2 border-white" />
      <div className="flex items-center gap-3 mb-3">
        <div className={\`w-10 h-10 rounded-xl flex items-center justify-center \${progress === 100 ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}\`}>
          {progress === 100 ? <CheckCircle2 size={24} /> : <BookOpen size={24} />}
        </div>
        <div>
          <h3 className="font-bold text-slate-900 leading-tight line-clamp-1">{category ? category.name : 'Select a course'}</h3>
          <p className="text-xs text-slate-500 font-medium tracking-wide uppercase">Course Progress Tracker</p>
        </div>
      </div>
      
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs font-bold">
          <span className="text-slate-600">Completion</span>
          <span className={progress === 100 ? 'text-emerald-600' : 'text-indigo-600'}>{progress}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: \`\${progress}%\` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className={\`h-full rounded-full \${progress === 100 ? 'bg-emerald-500' : 'bg-indigo-500'}\`}
          />
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} className="w-3 h-3 bg-indigo-500 border-2 border-white" />
    </motion.div>
  );
};
`;

code = code.replace(/const EditableNode = \(\{ data, id, isConnectable \}: any\) => \{/, courseProgressNodeStr + '\nconst EditableNode = ({ data, id, isConnectable }: any) => {');

code = code.replace(/const nodeTypes = \{\n  editableNode: EditableNode,\n\};/, `const nodeTypes = {
  editableNode: EditableNode,
  courseProgressNode: CourseProgressNode,
};`);

// Update exported component props
code = code.replace(/export default function WorkflowView\(\{ categories \}: \{ categories: any\[\] \}\) \{/, 'export default function WorkflowView({ categories, classes, completedClasses }: any) {');

// Add "Add Course Progress Step" button
const addNodeFunctions = `
  const addNode = () => {
    const newNode: Node = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'editableNode',
      position: { x: Math.random() * 200 + 100, y: Math.random() * 200 + 100 },
      data: { label: '', completed: false },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const addCourseNode = () => {
    const newNode: Node = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'courseProgressNode',
      position: { x: Math.random() * 200 + 100, y: Math.random() * 200 + 100 },
      data: { courseId: selectedCourseId },
    };
    setNodes((nds) => [...nds, newNode]);
  };
`;

code = code.replace(/const addNode = \(\) => \{[\s\S]*?setNodes\(\(nds\) => \[\.\.\.nds, newNode\]\);\n  \};/, addNodeFunctions);

// Inject categories, classes, completedClasses into courseProgressNode data
const nodesWithPropsStr = `  const nodesWithProps = nodes.map(node => ({
    ...node,
    data: {
      ...node.data,
      onToggleComplete,
      onChangeLabel,
      ...(node.type === 'courseProgressNode' ? { categories, classes, completedClasses, courseId: selectedCourseId } : {})
    }
  }));`;

code = code.replace(/const nodesWithProps = nodes\.map\(node => \(\{\n[\s\S]*?\}\)\);/, nodesWithPropsStr);


const buttonsUI = `          <div className="flex gap-2 w-full md:w-auto">
            <button 
              onClick={clearWorkflow}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors border border-slate-300 cursor-pointer whitespace-nowrap"
            >
              Clear Flow
            </button>
            <button 
              onClick={addNode}
              className="bg-white hover:bg-slate-50 text-indigo-600 border border-indigo-200 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer w-full md:w-auto whitespace-nowrap"
            >
              + Text Step
            </button>
            <button 
              onClick={addCourseNode}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer w-full md:w-auto whitespace-nowrap"
            >
              + Course Node
            </button>
          </div>`;

code = code.replace(/<div className="flex gap-2 w-full md:w-auto">[\s\S]*?<\/div>/, buttonsUI);


fs.writeFileSync('src/WorkflowView.tsx', code);
console.log("Workflow modified with CourseProgress node");
