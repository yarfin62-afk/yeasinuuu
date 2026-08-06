const fs = require('fs');
let code = fs.readFileSync('src/index.css', 'utf8');

const oldZigzag = `.zigzag-item:nth-child(even) {
  transform: translateX(40px);
}

.zigzag-item:nth-child(odd) {
  transform: translateX(-20px);
}`;

const newZigzag = `.zigzag-item {
  opacity: 0;
  animation: 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}

@keyframes zigzagEnterMobile {
  from { opacity: 0; transform: translateY(40px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 767px) {
  .zigzag-item {
    animation-name: zigzagEnterMobile !important;
  }
}

@media (min-width: 768px) {
  .zigzag-item:nth-child(even) {
    animation-name: zigzagEnterEven;
  }
  .zigzag-item:nth-child(odd) {
    animation-name: zigzagEnterOdd;
  }
}

@keyframes zigzagEnterEven {
  from { opacity: 0; transform: translateY(40px) translateX(0); }
  to { opacity: 1; transform: translateY(0) translateX(30px); }
}

@keyframes zigzagEnterOdd {
  from { opacity: 0; transform: translateY(40px) translateX(0); }
  to { opacity: 1; transform: translateY(0) translateX(-30px); }
}`;

code = code.replace(oldZigzag, newZigzag);
fs.writeFileSync('src/index.css', code);
console.log("CSS patched");
