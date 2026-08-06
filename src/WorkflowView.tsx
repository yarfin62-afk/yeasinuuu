import React, { useState, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Node,
  Edge,
  NodeChange,
  EdgeChange,
  Connection,
  Handle,
  Position
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { CheckCircle2, Circle, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';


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
      className={`p-5 rounded-2xl border-2 shadow-lg min-w-[280px] bg-white transition-all ${progress === 100 ? 'border-emerald-500 shadow-emerald-500/20' : 'border-indigo-400'}`}
    >
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} className="w-3 h-3 bg-indigo-500 border-2 border-white" />
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${progress === 100 ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}`}>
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
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className={`h-full rounded-full ${progress === 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
          />
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} className="w-3 h-3 bg-indigo-500 border-2 border-white" />
    </motion.div>
  );
};

const EditableNode = ({ data, id, isConnectable }: any) => {
  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`p-4 rounded-xl border-2 transition-all duration-300 ${data.completed ? 'border-emerald-500 bg-emerald-50 shadow-emerald-500/20' : 'border-slate-300 bg-white hover:border-indigo-400'} shadow-md min-w-[240px]`}
    >
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} className="w-3 h-3 bg-indigo-500 border-2 border-white" />
      <div className="flex items-center gap-3">
        <button 
          onClick={() => data.onToggleComplete(id)} 
          className="focus:outline-none flex-shrink-0 cursor-pointer"
        >
          {data.completed ? (
            <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200 }}>
              <CheckCircle2 className="text-emerald-500" size={26} />
            </motion.div>
          ) : (
            <Circle className="text-slate-300 hover:text-indigo-500 transition-colors" size={26} />
          )}
        </button>
        <input 
          value={data.label} 
          onChange={(e) => data.onChangeLabel(id, e.target.value)} 
          className={`font-semibold w-full bg-transparent focus:outline-none transition-colors ${data.completed ? 'text-emerald-800 line-through opacity-70' : 'text-slate-900'}`}
          placeholder="Type step here..."
        />
      </div>
      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} className="w-3 h-3 bg-indigo-500 border-2 border-white" />
    </motion.div>
  );
};

const nodeTypes = {
  editableNode: EditableNode,
  courseProgressNode: CourseProgressNode,
};

const initialNodes: Node[] = [
  { id: '1', type: 'editableNode', position: { x: 250, y: 50 }, data: { label: 'Start Workflow', completed: false } },
];
const initialEdges: Edge[] = [];

export default function WorkflowView({ categories, classes, completedClasses }: any) {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(categories.length > 0 ? categories[0].id : null);
  
  // Load from local storage dynamically based on selected course
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);

  useEffect(() => {
    if (!selectedCourseId) return;
    const savedNodes = localStorage.getItem(`workflow-nodes-${selectedCourseId}`);
    const savedEdges = localStorage.getItem(`workflow-edges-${selectedCourseId}`);
    setNodes(savedNodes ? JSON.parse(savedNodes) : initialNodes);
    setEdges(savedEdges ? JSON.parse(savedEdges) : initialEdges);
  }, [selectedCourseId]);

  useEffect(() => {
    if (!selectedCourseId) return;
    localStorage.setItem(`workflow-nodes-${selectedCourseId}`, JSON.stringify(nodes));
  }, [nodes, selectedCourseId]);

  useEffect(() => {
    if (!selectedCourseId) return;
    localStorage.setItem(`workflow-edges-${selectedCourseId}`, JSON.stringify(edges));
  }, [edges, selectedCourseId]);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );
  const onConnect = useCallback(
    (params: Connection | Edge) => setEdges((eds) => addEdge(params, eds)),
    []
  );

  const onToggleComplete = useCallback((id: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return { ...node, data: { ...node.data, completed: !node.data.completed } };
        }
        return node;
      })
    );
  }, []);

  const onChangeLabel = useCallback((id: string, newLabel: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return { ...node, data: { ...node.data, label: newLabel } };
        }
        return node;
      })
    );
  }, []);

  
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


  const clearWorkflow = () => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  };

    const nodesWithProps = nodes.map(node => ({
    ...node,
    data: {
      ...node.data,
      onToggleComplete,
      onChangeLabel,
      ...(node.type === 'courseProgressNode' ? { categories, classes, completedClasses, courseId: selectedCourseId } : {})
    }
  }));

  const edgesWithAnimation = edges.map(edge => {
    const sourceNode = nodes.find(n => n.id === edge.source);
    const isSourceCompleted = sourceNode?.data?.completed;
    return {
      ...edge,
      animated: isSourceCompleted,
      style: { 
        stroke: isSourceCompleted ? '#10b981' : '#94a3b8', 
        strokeWidth: 2 
      }
    };
  });

  if (!categories || categories.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xl h-[700px] flex items-center justify-center">
        <div className="text-center text-slate-500">
          <BookOpen size={48} className="mx-auto mb-4 text-slate-300" />
          <h2 className="text-xl font-bold text-slate-700">No Courses Available</h2>
          <p className="text-sm">Create a course first to attach a workflow to it.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xl h-[700px] flex flex-col">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Course Workflow</h2>
          <p className="text-sm font-medium text-slate-500 mt-1">Map out steps for your selected course.</p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <select 
            value={selectedCourseId || ''} 
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5 outline-none font-bold min-w-[200px]"
          >
            {categories.map((cat: any) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>

                    <div className="flex gap-2 w-full md:w-auto">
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
          </div>
        </div>
      </div>
      <div className="flex-1 bg-slate-50 rounded-2xl overflow-hidden border border-slate-200 relative">
        <ReactFlow
          nodes={nodesWithProps}
          edges={edgesWithAnimation}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
          colorMode="light"
        >
          <Background color="#cbd5e1" gap={16} />
          <Controls className="bg-white border-slate-200 shadow-sm" />
        </ReactFlow>
      </div>
    </div>
  );
}
