const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const replacement = `            </AnimatePresence>
          </div>
        </div>
        {categories.length === 0 && (`;

code = code.replace(`            </AnimatePresence>\n        {categories.length === 0 && (`, replacement);
fs.writeFileSync('src/App.tsx', code);
