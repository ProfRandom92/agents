#!/bin/bash

# 🏺 Keramikwerkstatt Bestellsystem - 1-Click Installation
# Automatische Installation und Setup

set -e  # Exit bei Fehlern

# Farben für Output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

# ASCII Art Header
echo -e "${PURPLE}"
echo "🏺 =================================="
echo "   KERAMIKWERKSTATT BESTELLSYSTEM"
echo "   1-Click Installation"
echo "=================================== 🏺"
echo -e "${NC}"

# Funktionen
print_step() {
    echo -e "${BLUE}[SCHRITT]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[⚠]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

# System-Checks
check_requirements() {
    print_step "Prüfe Systemvoraussetzungen..."
    
    # Node.js prüfen
    if ! command -v node &> /dev/null; then
        print_error "Node.js ist nicht installiert!"
        echo "Bitte installieren Sie Node.js von: https://nodejs.org/"
        exit 1
    fi
    
    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 16 ]; then
        print_error "Node.js Version 16+ erforderlich. Aktuelle Version: $(node --version)"
        exit 1
    fi
    
    # npm prüfen
    if ! command -v npm &> /dev/null; then
        print_error "npm ist nicht installiert!"
        exit 1
    fi
    
    print_success "Node.js $(node --version) und npm $(npm --version) gefunden"
}

# Verzeichnisse erstellen
setup_directories() {
    print_step "Erstelle Projektverzeichnisse..."
    
    mkdir -p database
    mkdir -p public/css
    mkdir -p public/js
    mkdir -p public/uploads
    mkdir -p routes
    mkdir -p invoices
    
    # Placeholder für uploads
    touch public/uploads/.gitkeep
    
    print_success "Verzeichnisse erstellt"
}

# Dependencies installieren
install_dependencies() {
    print_step "Installiere Abhängigkeiten..."
    
    if [ -f "package.json" ]; then
        npm install --silent
        print_success "Abhängigkeiten installiert"
    else
        print_error "package.json nicht gefunden!"
        exit 1
    fi
}

# Datenbank initialisieren
setup_database() {
    print_step "Initialisiere Datenbank..."
    
    if [ -f "database/init.js" ]; then
        node database/init.js
        print_success "Datenbank initialisiert mit Beispieldaten"
    else
        print_error "Datenbank-Setup-Datei nicht gefunden!"
        exit 1
    fi
}

# .gitignore erstellen
create_gitignore() {
    print_step "Erstelle .gitignore..."
    
    cat > .gitignore << 'EOL'
# Dependencies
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

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# nyc test coverage
.nyc_output

# Dependency directories
node_modules/

# Optional npm cache directory
.npm

# Optional eslint cache
.eslintcache

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# dotenv environment variables file
.env

# MacOS
.DS_Store

# Windows
Thumbs.db
ehthumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo
*~
EOL
    
    print_success ".gitignore erstellt"
}

# Startup-Script erstellen
create_startup_script() {
    print_step "Erstelle Startup-Script..."
    
    cat > start.sh << 'EOL'
#!/bin/bash
echo "🏺 Starte Keramikwerkstatt-Bestellsystem..."
echo "🌐 Online-Shop: http://localhost:3000"
echo "⚙️ Admin-Panel: http://localhost:3000/admin"
echo "🔑 Admin-Login: admin / admin123"
echo ""
echo "Drücken Sie Ctrl+C zum Beenden"
echo ""

npm start
EOL
    
    chmod +x start.sh
    
    print_success "Startup-Script erstellt (./start.sh)"
}

# Windows Batch-Datei erstellen
create_windows_startup() {
    print_step "Erstelle Windows Startup-Script..."
    
    cat > start.bat << 'EOL'
@echo off
echo 🏺 Starte Keramikwerkstatt-Bestellsystem...
echo 🌐 Online-Shop: http://localhost:3000
echo ⚙️ Admin-Panel: http://localhost:3000/admin
echo 🔑 Admin-Login: admin / admin123
echo.
echo Drücken Sie Ctrl+C zum Beenden
echo.

npm start
pause
EOL
    
    print_success "Windows Startup-Script erstellt (start.bat)"
}

# Systemd Service erstellen (optional)
create_systemd_service() {
    if command -v systemctl &> /dev/null; then
        print_step "Erstelle Systemd Service-Vorlage..."
        
        cat > keramikwerkstatt.service << EOL
[Unit]
Description=Keramikwerkstatt Bestellsystem
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$(pwd)
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
EOL
        
        print_success "Systemd Service-Vorlage erstellt (keramikwerkstatt.service)"
        print_warning "Zum Aktivieren: sudo cp keramikwerkstatt.service /etc/systemd/system/ && sudo systemctl enable keramikwerkstatt"
    fi
}

# Desktop-Verknüpfung erstellen (Linux)
create_desktop_shortcut() {
    if [ "$XDG_CURRENT_DESKTOP" ]; then
        print_step "Erstelle Desktop-Verknüpfung..."
        
        DESKTOP_FILE="$HOME/Desktop/Keramikwerkstatt.desktop"
        
        cat > "$DESKTOP_FILE" << EOL
[Desktop Entry]
Version=1.0
Type=Application
Name=Keramikwerkstatt Bestellsystem
Comment=Online-Bestellsystem für Keramikwerkstatt
Exec=gnome-terminal -- bash -c "cd $(pwd) && ./start.sh"
Icon=applications-internet
Terminal=false
Categories=Office;Development;
EOL
        
        chmod +x "$DESKTOP_FILE"
        print_success "Desktop-Verknüpfung erstellt"
    fi
}

# Browser öffnen
open_browser() {
    print_step "Bereite Browser-Start vor..."
    
    cat > open-browser.sh << 'EOL'
#!/bin/bash
sleep 3
if command -v xdg-open &> /dev/null; then
    xdg-open http://localhost:3000
elif command -v open &> /dev/null; then
    open http://localhost:3000
elif command -v start &> /dev/null; then
    start http://localhost:3000
else
    echo "Öffnen Sie manuell: http://localhost:3000"
fi
EOL
    
    chmod +x open-browser.sh
    print_success "Browser-Starter erstellt"
}

# Backup-Script erstellen
create_backup_script() {
    print_step "Erstelle Backup-Script..."
    
    cat > backup.sh << 'EOL'
#!/bin/bash
# Backup-Script für Keramikwerkstatt-Bestellsystem

BACKUP_DIR="backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="backup_$DATE"

echo "🔄 Erstelle Backup..."

# Backup-Verzeichnis erstellen
mkdir -p $BACKUP_DIR

# Datenbank backup
if [ -f "database/keramikwerkstatt.db" ]; then
    cp "database/keramikwerkstatt.db" "$BACKUP_DIR/${BACKUP_FILE}.db"
    echo "✓ Datenbank gesichert"
fi

# Uploads backup
if [ -d "public/uploads" ]; then
    tar -czf "$BACKUP_DIR/${BACKUP_FILE}_uploads.tar.gz" public/uploads/
    echo "✓ Uploads gesichert"
fi

# Rechnungen backup
if [ -d "invoices" ]; then
    tar -czf "$BACKUP_DIR/${BACKUP_FILE}_invoices.tar.gz" invoices/
    echo "✓ Rechnungen gesichert"
fi

echo "🎉 Backup abgeschlossen: $BACKUP_DIR/$BACKUP_FILE"
EOL
    
    chmod +x backup.sh
    print_success "Backup-Script erstellt (./backup.sh)"
}

# Hauptinstallation
main() {
    echo -e "${GREEN}Starte 1-Click Installation...${NC}"
    echo ""
    
    check_requirements
    setup_directories
    install_dependencies
    setup_database
    create_gitignore
    create_startup_script
    create_windows_startup
    create_systemd_service
    create_desktop_shortcut
    open_browser
    create_backup_script
    
    echo ""
    echo -e "${PURPLE}🎉 =================================="
    echo "   INSTALLATION ABGESCHLOSSEN!"
    echo "=================================== 🎉${NC}"
    echo ""
    echo -e "${GREEN}✓ Keramikwerkstatt-Bestellsystem erfolgreich installiert!${NC}"
    echo ""
    echo -e "${BLUE}📋 Nächste Schritte:${NC}"
    echo "   1. Server starten: ${YELLOW}./start.sh${NC} (oder ${YELLOW}npm start${NC})"
    echo "   2. Browser öffnen: ${YELLOW}http://localhost:3000${NC}"
    echo "   3. Admin-Panel: ${YELLOW}http://localhost:3000/admin${NC}"
    echo "   4. Admin-Login: ${YELLOW}admin / admin123${NC}"
    echo ""
    echo -e "${BLUE}🛠️ Weitere Scripte:${NC}"
    echo "   • Backup erstellen: ${YELLOW}./backup.sh${NC}"
    echo "   • Windows starten: ${YELLOW}start.bat${NC}"
    echo ""
    echo -e "${YELLOW}⚠️ WICHTIG:${NC} Ändern Sie das Admin-Passwort nach der ersten Anmeldung!"
    echo ""
    
    # Angebot zum direkten Start
    read -p "$(echo -e ${GREEN}Möchten Sie das System jetzt starten? [j/N]: ${NC})" -n 1 -r
    echo
    if [[ $REPLY =~ ^[JjYy]$ ]]; then
        echo -e "${GREEN}Starte Server...${NC}"
        ./open-browser.sh &
        ./start.sh
    else
        echo -e "${BLUE}System bereit! Starten Sie mit: ${YELLOW}./start.sh${NC}"
    fi
}

# Installation starten
main "$@"
