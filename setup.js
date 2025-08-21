const fs = require('fs');
const path = require('path');

console.log('🚀 Keramikwerkstatt-Bestellsystem Setup gestartet...\n');

// Verzeichnisse erstellen
const directories = [
  'database',
  'public',
  'public/css',
  'public/js',
  'public/uploads',
  'routes',
  'invoices'
];

directories.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Verzeichnis erstellt: ${dir}`);
  } else {
    console.log(`ℹ️  Verzeichnis existiert bereits: ${dir}`);
  }
});

// .gitignore erstellen
const gitignoreContent = `node_modules/
database/*.db
invoices/*.pdf
public/uploads/*
!public/uploads/.gitkeep
.env
*.log
`;

fs.writeFileSync('.gitignore', gitignoreContent);
console.log('✅ .gitignore erstellt');

// Placeholder-Datei für Uploads
fs.writeFileSync('public/uploads/.gitkeep', '');
console.log('✅ Upload-Verzeichnis vorbereitet');

console.log('\n🎉 Setup abgeschlossen!');
console.log('📋 Nächste Schritte:');
console.log('   1. npm install');
console.log('   2. npm run init-db');
console.log('   3. npm start');
console.log('\n🌐 Dann öffnen Sie: http://localhost:3000');
