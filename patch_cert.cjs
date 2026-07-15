const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// replace showCertificate state
code = code.replace(
  /const \[showCertificate, setShowCertificate\] = useState\(false\);/g,
  "const [showCertificate, setShowCertificate] = useState(false);\n  const [certificateData, setCertificateData] = useState<{courseName: string, userName: string, date: string} | null>(null);"
);

// update onViewCertificate handler in DashboardView
code = code.replace(
  /onViewCertificate=\{\(\) => setShowCertificate\(true\)\}/g,
  "onViewCertificate={(courseName: string) => { setCertificateData({ courseName: courseName || 'All Courses', userName: userName, date: new Date().toLocaleDateString() }); setShowCertificate(true); }}"
);

// We need to update DashboardView to pass courseName. Wait, DashboardView currently has a global certificate button.
// Let's pass null or 'SkillVault AI Masterclass' if it's the global button.
// And for each category that is 100% completed, we can add a 'View Certificate' button?
// Let's modify DashboardView first.
