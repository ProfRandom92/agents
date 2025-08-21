#!/usr/bin/env node

/**
 * 🏺 Keramikwerkstatt Bestellsystem - 1-Click Installation
 * Cross-Platform Installation Script (Node.js)
 * Funktioniert auf Windows, macOS und Linux
 */

const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');
const os = require('os');

// Farben für Konsolen-Output
const colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    purple: '\x1b[35m',
    cyan: '\x1b[36m'
};

// Cross-platform Kompatibilität
const isWindows = os.platform() === 'win32';
const isMacOS = os.platform() === 'darwin';
const isLinux = os.platform() === 'linux';

class KeramisInstaller {
    constructor() {
        this.projectRoot = process.cwd();
        this.steps = [
            'checkRequirements',
            'setupDirectories', 
            'installDependencies',
            'setupDatabase',
            'createConfigFiles',
            'createStartupScripts',
            'createDesktopShortcut',
            'createBackupScript',
            'finalizeInstallation'
        ];
        this.currentStep = 0;
    }

    // Utility-Funktionen für farbigen Output
    log(message, color = 'reset') {
        console.log(`${colors[color]}${message}${colors.reset}`);
    }

    printHeader() {
        this.log('\n🏺 ===================================', 'purple');
        this.log('   KERAMIKWERKSTATT BESTELLSYSTEM', 'purple');
        this.log('   1-Click Installation', 'purple');
        this.log('==================================== 🏺\n', 'purple');
    }

    printStep(message) {
        this.currentStep++;
        this.log(`[SCHRITT ${this.currentStep}/${this.steps.length}] ${message}`, 'blue');
    }

    printSuccess(message) {
        this.log(`[✓] ${message}`, 'green');
    }

    printWarning(message) {
        this.log(`[⚠] ${message}`, 'yellow');
    }

    printError(message) {
        this.log(`[✗] ${message}`, 'red');
    }

    // Systemvoraussetzungen prüfen
    checkRequirements() {
        this.printStep('Prüfe Systemvoraussetzungen...');
        
        try {
            // Node.js Version prüfen
            const nodeVersion = process.version;
            const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
            
            if (majorVersion < 16) {
                this.printError(`Node.js Version 16+ erforderlich. Aktuelle Version: ${nodeVersion}`);
                process.exit(1);
            }
            
            // npm prüfen
            execSync('npm --version', { stdio: 'pipe' });
            
            this.printSuccess(`Node.js ${nodeVersion} und npm gefunden`);
            this.printSuccess(`Betriebssystem: ${os.platform()} ${os.arch()}`);
            
        } catch (error) {
            this.printError('npm ist nicht verfügbar!');
            this.printError('Bitte installieren Sie Node.js von: https://nodejs.org/');
            process.exit(1);
        }
    }

    // Projektverzeichnisse erstellen
    setupDirectories() {
        this.printStep('Erstelle Projektverzeichnisse...');
        
        const directories = [
            'database',
            'public/css',
            'public/js', 
            'public/uploads',
            'routes',
            'invoices',
            'backups'
        ];
        
        directories.forEach(dir => {
            const fullPath = path.join(this.projectRoot, dir);
            if (!fs.existsSync(fullPath)) {
                fs.mkdirSync(fullPath, { recursive: true });
            }
        });
        
        // Placeholder für uploads
        const gitkeepPath = path.join(this.projectRoot, 'public/uploads/.gitkeep');
        fs.writeFileSync(gitkeepPath, '');
        
        this.printSuccess('Verzeichnisse erstellt');
    }

    // Dependencies installieren
    installDependencies() {
        this.printStep('Installiere Abhängigkeiten...');
        
        const packageJsonPath = path.join(this.projectRoot, 'package.json');
        if (!fs.existsSync(packageJsonPath)) {
            this.printError('package.json nicht gefunden!');
            process.exit(1);
        }
        
        try {
            this.log('   Downloading packages...', 'cyan');
            execSync('npm install', { 
                stdio: ['pipe', 'pipe', 'pipe'],
                cwd: this.projectRoot 
            });
            this.printSuccess('Abhängigkeiten installiert');
        } catch (error) {
            this.printError('Fehler beim Installieren der Abhängigkeiten');
            this.printError(error.message);
            process.exit(1);
        }
    }

    // Datenbank initialisieren
    setupDatabase() {
        this.printStep('Initialisiere Datenbank...');
        
        const dbInitPath = path.join(this.projectRoot, 'database/init.js');
        if (!fs.existsSync(dbInitPath)) {
            this.printError('Datenbank-Setup-Datei nicht gefunden!');
            process.exit(1);
        }
        
        try {
            execSync('node database/init.js', { 
                stdio: 'inherit',
                cwd: this.projectRoot 
            });
            this.printSuccess('Datenbank initialisiert mit Beispieldaten');
        } catch (error) {
            this.printError('Fehler beim Initialisieren der Datenbank');
            process.exit(1);
        }
    }

    // Konfigurationsdateien erstellen
    createConfigFiles() {
        this.printStep('Erstelle Konfigurationsdateien...');
        
        // .gitignore
        const gitignoreContent = `# Dependencies
node_modules/

# Database
database/*.db

# Generated files
invoices/*.pdf

# Uploads (keep structure but ignore files)
public/uploads/*
!public/uploads/.gitkeep

# Environment files
.env
.env.local

# Logs
*.log
npm-debug.log*

# Backups
backups/

# OS specific
${isWindows ? 'Thumbs.db\nehthumbs.db\nDesktop.ini' : '.DS_Store'}

# IDE
.vscode/
.idea/
*.swp
*.swo
*~
`;
        
        fs.writeFileSync(path.join(this.projectRoot, '.gitignore'), gitignoreContent);
        
        // Environment-Vorlage
        const envTemplate = `# Keramikwerkstatt Bestellsystem - Umgebungsvariablen
# Kopieren Sie diese Datei nach .env und passen Sie die Werte an

# Server-Konfiguration
PORT=3000
NODE_ENV=development

# Session-Secret (WICHTIG: Ändern Sie dies für Produktionsumgebungen!)
SESSION_SECRET=keramikwerkstatt-secret-key-change-this

# Datenbank
DB_PATH=./database/keramikwerkstatt.db

# E-Mail-Konfiguration (optional)
# SMTP_HOST=
# SMTP_PORT=587
# SMTP_USER=
# SMTP_PASS=

# Upload-Konfiguration
MAX_FILE_SIZE=5MB
UPLOAD_PATH=./public/uploads

# MwSt.-Satz
TAX_RATE=0.19

# Werkstatt-Informationen
WORKSHOP_NAME="Keramikwerkstatt Alexander Kölnberger"
WORKSHOP_ADDRESS="Werkstattstraße 123"
WORKSHOP_CITY="12345 Keramikstadt"
WORKSHOP_PHONE="+49 123 456789"
WORKSHOP_EMAIL="info@keramikwerkstatt.de"
`;
        
        fs.writeFileSync(path.join(this.projectRoot, '.env.example'), envTemplate);
        
        this.printSuccess('Konfigurationsdateien erstellt');
    }

    // Startup-Scripte erstellen
    createStartupScripts() {
        this.printStep('Erstelle Startup-Scripte...');
        
        // Unix/Linux/macOS Script
        const bashScript = `#!/bin/bash
echo "🏺 Starte Keramikwerkstatt-Bestellsystem..."
echo "🌐 Online-Shop: http://localhost:3000"
echo "⚙️ Admin-Panel: http://localhost:3000/admin"
echo "🔑 Admin-Login: admin / admin123"
echo ""
echo "Drücken Sie Ctrl+C zum Beenden"
echo ""

# Browser öffnen (nach 3 Sekunden)
(sleep 3 && (
    if command -v xdg-open &> /dev/null; then
        xdg-open http://localhost:3000
    elif command -v open &> /dev/null; then
        open http://localhost:3000
    fi
)) &

npm start
`;
        
        // Windows Batch Script
        const batchScript = `@echo off
echo 🏺 Starte Keramikwerkstatt-Bestellsystem...
echo 🌐 Online-Shop: http://localhost:3000
echo ⚙️ Admin-Panel: http://localhost:3000/admin
echo 🔑 Admin-Login: admin / admin123
echo.
echo Drücken Sie Ctrl+C zum Beenden
echo.

timeout /t 3 /nobreak >nul
start http://localhost:3000

npm start
pause
`;
        
        // PowerShell Script
        const psScript = `Write-Host "🏺 Starte Keramikwerkstatt-Bestellsystem..." -ForegroundColor Magenta
Write-Host "🌐 Online-Shop: http://localhost:3000" -ForegroundColor Cyan
Write-Host "⚙️ Admin-Panel: http://localhost:3000/admin" -ForegroundColor Cyan
Write-Host "🔑 Admin-Login: admin / admin123" -ForegroundColor Yellow
Write-Host ""
Write-Host "Drücken Sie Ctrl+C zum Beenden" -ForegroundColor Gray
Write-Host ""

Start-Sleep -Seconds 3
Start-Process "http://localhost:3000"

npm start
`;
        
        // Scripte schreiben
        fs.writeFileSync(path.join(this.projectRoot, 'start.sh'), bashScript);
        fs.writeFileSync(path.join(this.projectRoot, 'start.bat'), batchScript);
        fs.writeFileSync(path.join(this.projectRoot, 'start.ps1'), psScript);
        
        // Ausführungsrechte setzen (Unix-Systeme)
        if (!isWindows) {
            try {
                execSync('chmod +x start.sh', { cwd: this.projectRoot });
            } catch (error) {
                // Ignorieren falls chmod nicht verfügbar
            }
        }
        
        this.printSuccess('Startup-Scripte erstellt');
    }

    // Desktop-Verknüpfung erstellen
    createDesktopShortcut() {
        this.printStep('Erstelle Desktop-Verknüpfung...');
        
        try {
            if (isWindows) {
                this.createWindowsShortcut();
            } else if (isLinux) {
                this.createLinuxDesktopFile();
            } else if (isMacOS) {
                this.createMacOSAlias();
            }
            this.printSuccess('Desktop-Verknüpfung erstellt');
        } catch (error) {
            this.printWarning('Desktop-Verknüpfung konnte nicht erstellt werden');
        }
    }

    createWindowsShortcut() {
        const vbsScript = `
Set objShell = CreateObject("WScript.Shell")
Set objShortcut = objShell.CreateShortcut("${os.homedir()}\\Desktop\\Keramikwerkstatt.lnk")
objShortcut.TargetPath = "${this.projectRoot}\\start.bat"
objShortcut.WorkingDirectory = "${this.projectRoot}"
objShortcut.Description = "Keramikwerkstatt Bestellsystem"
objShortcut.IconLocation = "shell32.dll,21"
objShortcut.Save
`;
        const vbsPath = path.join(this.projectRoot, 'create_shortcut.vbs');
        fs.writeFileSync(vbsPath, vbsScript);
        execSync(`cscript //nologo "${vbsPath}"`, { stdio: 'pipe' });
        fs.unlinkSync(vbsPath);
    }

    createLinuxDesktopFile() {
        const desktopFile = `[Desktop Entry]
Version=1.0
Type=Application
Name=Keramikwerkstatt Bestellsystem
Comment=Online-Bestellsystem für Keramikwerkstatt
Exec=gnome-terminal -- bash -c "cd ${this.projectRoot} && ./start.sh"
Icon=applications-internet
Terminal=false
Categories=Office;Development;
`;
        const desktopPath = path.join(os.homedir(), 'Desktop', 'Keramikwerkstatt.desktop');
        fs.writeFileSync(desktopPath, desktopFile);
        execSync(`chmod +x "${desktopPath}"`, { stdio: 'pipe' });
    }

    createMacOSAlias() {
        // Vereinfachtes AppleScript für macOS
        const applescript = `
tell application "Finder"
    make alias file to POSIX file "${this.projectRoot}/start.sh" at desktop
    set name of result to "Keramikwerkstatt"
end tell
`;
        const scriptPath = path.join(this.projectRoot, 'create_alias.scpt');
        fs.writeFileSync(scriptPath, applescript);
        execSync(`osascript "${scriptPath}"`, { stdio: 'pipe' });
        fs.unlinkSync(scriptPath);
    }

    // Backup-Script erstellen
    createBackupScript() {
        this.printStep('Erstelle Backup-Script...');
        
        const backupScriptJS = `#!/usr/bin/env node
// Backup-Script für Keramikwerkstatt-Bestellsystem

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const createBackup = () => {
    const date = new Date();
    const timestamp = date.toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const backupDir = 'backups';
    const backupName = \`backup_\${timestamp}\`;
    
    console.log('🔄 Erstelle Backup...');
    
    // Backup-Verzeichnis erstellen
    if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir);
    }
    
    // Datenbank backup
    const dbPath = 'database/keramikwerkstatt.db';
    if (fs.existsSync(dbPath)) {
        fs.copyFileSync(dbPath, \`\${backupDir}/\${backupName}.db\`);
        console.log('✓ Datenbank gesichert');
    }
    
    // Uploads und Rechnungen als ZIP (falls verfügbar)
    try {
        if (fs.existsSync('public/uploads') && fs.readdirSync('public/uploads').length > 1) {
            // Node.js native ZIP wäre komplex, nutze System-Tools falls verfügbar
            try {
                execSync(\`tar -czf \${backupDir}/\${backupName}_uploads.tar.gz public/uploads/\`);
                console.log('✓ Uploads gesichert');
            } catch (e) {
                console.log('⚠ Uploads-Backup übersprungen (tar nicht verfügbar)');
            }
        }
        
        if (fs.existsSync('invoices') && fs.readdirSync('invoices').length > 0) {
            try {
                execSync(\`tar -czf \${backupDir}/\${backupName}_invoices.tar.gz invoices/\`);
                console.log('✓ Rechnungen gesichert');
            } catch (e) {
                console.log('⚠ Rechnungs-Backup übersprungen (tar nicht verfügbar)');
            }
        }
    } catch (error) {
        console.log('⚠ Einige Dateien konnten nicht gesichert werden');
    }
    
    console.log(\`🎉 Backup abgeschlossen: \${backupDir}/\${backupName}\`);
};

createBackup();
`;
        
        fs.writeFileSync(path.join(this.projectRoot, 'backup.js'), backupScriptJS);
        
        // Auch einfache Shell/Batch-Versionen
        const bashBackup = `#!/bin/bash
echo "🔄 Erstelle Backup..."
node backup.js
`;
        
        const batBackup = `@echo off
echo 🔄 Erstelle Backup...
node backup.js
pause
`;
        
        fs.writeFileSync(path.join(this.projectRoot, 'backup.sh'), bashBackup);
        fs.writeFileSync(path.join(this.projectRoot, 'backup.bat'), batBackup);
        
        if (!isWindows) {
            try {
                execSync('chmod +x backup.sh backup.js', { cwd: this.projectRoot });
            } catch (error) {
                // Ignorieren
            }
        }
        
        this.printSuccess('Backup-Scripte erstellt');
    }

    // Installation abschließen
    finalizeInstallation() {
        this.printStep('Finalisiere Installation...');
        
        // README für schnellen Start
        const quickStartReadme = `# 🏺 Keramikwerkstatt - Schnellstart

## 🚀 System starten
${isWindows ? '- Windows: Doppelklick auf `start.bat`' : '- Terminal: `./start.sh`'}
- Oder: \`npm start\`

## 🌐 URLs
- Online-Shop: http://localhost:3000
- Admin-Panel: http://localhost:3000/admin

## 🔑 Admin-Login
- Benutzername: \`admin\`
- Passwort: \`admin123\`

## 🛠️ Weitere Befehle
- Backup erstellen: ${isWindows ? '`backup.bat`' : '`./backup.sh`'} oder \`node backup.js\`
- Datenbank neu initialisieren: \`npm run init-db\`

## ⚠️ Wichtig
- Ändern Sie das Admin-Passwort nach der ersten Anmeldung!
- Erstellen Sie regelmäßig Backups Ihrer Daten

## 📖 Vollständige Dokumentation
Siehe \`README.md\` für detaillierte Informationen.
`;
        
        fs.writeFileSync(path.join(this.projectRoot, 'SCHNELLSTART.md'), quickStartReadme);
        
        this.printSuccess('Installation finalisiert');
    }

    // Hauptinstallation durchführen
    async install() {
        this.printHeader();
        this.log('Starte 1-Click Installation...', 'green');
        console.log();
        
        try {
            // Alle Installationsschritte durchführen
            this.checkRequirements();
            this.setupDirectories();
            this.installDependencies();
            this.setupDatabase();
            this.createConfigFiles();
            this.createStartupScripts();
            this.createDesktopShortcut();
            this.createBackupScript();
            this.finalizeInstallation();
            
            // Erfolgsmeldung
            this.showSuccessMessage();
            
        } catch (error) {
            this.printError('Installation fehlgeschlagen!');
            this.printError(error.message);
            process.exit(1);
        }
    }

    showSuccessMessage() {
        console.log();
        this.log('🎉 ====================================', 'purple');
        this.log('   INSTALLATION ABGESCHLOSSEN!', 'purple');
        this.log('==================================== 🎉', 'purple');
        console.log();
        this.log('✓ Keramikwerkstatt-Bestellsystem erfolgreich installiert!', 'green');
        console.log();
        this.log('📋 Nächste Schritte:', 'blue');
        this.log(`   1. Server starten: ${isWindows ? 'start.bat' : './start.sh'} (oder npm start)`, 'cyan');
        this.log('   2. Browser öffnen: http://localhost:3000', 'cyan');
        this.log('   3. Admin-Panel: http://localhost:3000/admin', 'cyan');
        this.log('   4. Admin-Login: admin / admin123', 'cyan');
        console.log();
        this.log('🛠️ Weitere Scripte:', 'blue');
        this.log(`   • Backup erstellen: ${isWindows ? 'backup.bat' : './backup.sh'}`, 'cyan');
        this.log('   • Schnellstart-Guide: SCHNELLSTART.md', 'cyan');
        console.log();
        this.log('⚠️ WICHTIG: Ändern Sie das Admin-Passwort nach der ersten Anmeldung!', 'yellow');
        console.log();
        
        // Angebot zum direkten Start
        this.promptStart();
    }

    promptStart() {
        const readline = require('readline');
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        
        rl.question('Möchten Sie das System jetzt starten? [j/N]: ', (answer) => {
            if (answer.toLowerCase() === 'j' || answer.toLowerCase() === 'y') {
                this.log('Starte Server...', 'green');
                rl.close();
                
                // Browser nach 3 Sekunden öffnen
                setTimeout(() => {
                    const startCommand = isWindows ? 'start' : isMacOS ? 'open' : 'xdg-open';
                    try {
                        execSync(`${startCommand} http://localhost:3000`, { stdio: 'pipe' });
                    } catch (error) {
                        // Browser-Start fehlgeschlagen, ignorieren
                    }
                }, 3000);
                
                // Server starten
                const server = spawn('npm', ['start'], { 
                    stdio: 'inherit',
                    cwd: this.projectRoot 
                });
                
                // Graceful shutdown
                process.on('SIGINT', () => {
                    server.kill();
                    process.exit(0);
                });
                
            } else {
                this.log(`System bereit! Starten Sie mit: ${isWindows ? 'start.bat' : './start.sh'}`, 'blue');
                rl.close();
            }
        });
    }
}

// Installation starten
if (require.main === module) {
    const installer = new KeramisInstaller();
    installer.install().catch(error => {
        console.error('Unerwarteter Fehler:', error);
        process.exit(1);
    });
}

module.exports = KeramisInstaller;
