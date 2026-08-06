const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldClientStr = `          {activeTab === 'clients' && isAdmin && (
            <AccessManagementView
              key="clients"
              categories={categories} 
            />
          )}`;

const newWorkflowStr = `          {activeTab === 'workflow' && (
            <WorkflowView key="workflow" />
          )}`;

code = code.replace(oldClientStr, newWorkflowStr);
fs.writeFileSync('src/App.tsx', code);
console.log("Main content patched correctly");
