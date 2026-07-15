const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Insert the certificate state near activeTab
code = code.replace(
  /const \[showConfetti, setShowConfetti\] = useState\(false\);/g,
  "const [showConfetti, setShowConfetti] = useState(false);\n  const [certificateData, setCertificateData] = useState<{courseName: string, userName: string, date: string} | null>(null);"
);

// DashboardView - add setCertificateData if not present
// we already replaced `onViewCertificate` correctly in App.tsx? Wait, `onViewCertificate` is passed from App.tsx down to DashboardView!
// Let's check `onViewCertificate={() => setShowCertificate(true)}` in App.tsx
code = code.replace(
  /onViewCertificate=\{\(\) => setShowCertificate\(true\)\}/g,
  "onViewCertificate={(courseName: string) => { setCertificateData({ courseName: typeof courseName === 'string' ? courseName : 'SkillVault AI Masterclass', userName: userName, date: new Date().toLocaleDateString() }); setShowCertificate(true); }}"
);

fs.writeFileSync('src/App.tsx', code);
