@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul

:: 🏺 Keramikwerkstatt Bestellsystem - 1-Click Installation für Windows
:: Automatische Installation und Setup

title Keramikwerkstatt Installation

echo.
echo 🏺 ===================================
echo    KERAMIKWERKSTATT BESTELLSYSTEM
echo    1-Click Installation für Windows
echo ==================================== 🏺
echo.

:: Funktionen definieren
goto :main

:print_step
    echo [SCHRITT] %~1
    goto :eof

:print_success
    echo [✓] %~1
    goto :eof

:print_warning
    echo [⚠] %~1
    goto :eof

:print_error
    echo [✗] %~1
    goto :eof

:check_requirements
    call :print_step "Prüfe Systemvoraussetzungen..."
    
    :: Node.js prüfen
    node --version >nul 2>&1
    if errorlevel 1 (
        call :print_error "Node.js ist nicht installiert!"
        echo Bitte installieren Sie Node.js von: https://nodejs.org/
        echo.
        pause
        exit /b 1
    )
    
    :: npm prüfen
    npm --version >nul 2>&1
    if errorlevel 1 (
        call :print_error "npm ist nicht installiert!"
        pause
        exit /b 1
    )
    
    for /f "tokens=1 delims=v" %%i in ('node --version') do set NODE_VERSION=%%i
    for /f "tokens=1 delims=." %%i in ("%NODE_VERSION%") do set NODE_MAJOR=%%i
    
    call :print_success "Node.js und npm gefunden"
    goto :eof

:setup_directories
    call :print_step "Erstelle Projektverzeichnisse..."
    
    if not exist "database" mkdir database
    if not exist "public\css" mkdir public\css
    if not exist "public\js" mkdir public\js
    if not exist "public\uploads" mkdir public\uploads
    if not exist "routes" mkdir routes
    if not exist "invoices" mkdir invoices
    
    :: Placeholder für uploads
    echo. > public\uploads\.gitkeep
    
    call :print_success "Verzeichnisse erstellt"
    goto :eof

:install_dependencies
    call :print_step "Installiere Abhängigkeiten..."
    
    if exist "package.json" (
        npm install --silent
        call :print_success "Abhängigkeiten installiert"
    ) else (
        call :print_error "package.json nicht gefunden!"
        pause
        exit /b 1
    )
    goto :eof

:setup_database
    call :print_step "Initialisiere Datenbank..."
    
    if exist "database\init.js" (
        node database\init.js
        call :print_success "Datenbank initialisiert mit Beispieldaten"
    ) else (
        call :print_error "Datenbank-Setup-Datei nicht gefunden!"
        pause
        exit /b 1
    )
    goto :eof

:create_gitignore
    call :print_step "Erstelle .gitignore..."
    
    (
        echo # Dependencies
        echo node_modules/
        echo.
        echo # Database
        echo database/*.db
        echo.
        echo # Generated files
        echo invoices/*.pdf
        echo.
        echo # Uploads
        echo public/uploads/*
        echo !public/uploads/.gitkeep
        echo.
        echo # Environment files
        echo .env
        echo .env.local
        echo.
        echo # Logs
        echo *.log
        echo npm-debug.log*
        echo.
        echo # Windows
        echo Thumbs.db
        echo ehthumbs.db
        echo Desktop.ini
        echo.
        echo # IDE
        echo .vscode/
        echo .idea/
        echo *.swp
        echo *.swo
    ) > .gitignore
    
    call :print_success ".gitignore erstellt"
    goto :eof

:create_startup_script
    call :print_step "Erstelle Startup-Script..."
    
    (
        echo @echo off
        echo echo 🏺 Starte Keramikwerkstatt-Bestellsystem...
        echo echo 🌐 Online-Shop: http://localhost:3000
        echo echo ⚙️ Admin-Panel: http://localhost:3000/admin
        echo echo 🔑 Admin-Login: admin / admin123
        echo echo.
        echo echo Drücken Sie Ctrl+C zum Beenden
        echo echo.
        echo.
        echo npm start
        echo pause
    ) > start.bat
    
    call :print_success "Startup-Script erstellt (start.bat)"
    goto :eof

:create_desktop_shortcut
    call :print_step "Erstelle Desktop-Verknüpfung..."
    
    set DESKTOP=%USERPROFILE%\Desktop
    set CURRENT_DIR=%CD%
    
    (
        echo Set objShell = CreateObject^("WScript.Shell"^)
        echo Set objShortcut = objShell.CreateShortcut^("%DESKTOP%\Keramikwerkstatt.lnk"^)
        echo objShortcut.TargetPath = "%CURRENT_DIR%\start.bat"
        echo objShortcut.WorkingDirectory = "%CURRENT_DIR%"
        echo objShortcut.Description = "Keramikwerkstatt Bestellsystem"
        echo objShortcut.IconLocation = "shell32.dll,21"
        echo objShortcut.Save
    ) > create_shortcut.vbs
    
    cscript //nologo create_shortcut.vbs
    del create_shortcut.vbs
    
    call :print_success "Desktop-Verknüpfung erstellt"
    goto :eof

:create_browser_opener
    call :print_step "Erstelle Browser-Starter..."
    
    (
        echo @echo off
        echo timeout /t 3 /nobreak ^>nul
        echo start http://localhost:3000
    ) > open-browser.bat
    
    call :print_success "Browser-Starter erstellt"
    goto :eof

:create_backup_script
    call :print_step "Erstelle Backup-Script..."
    
    (
        echo @echo off
        echo echo 🔄 Erstelle Backup...
        echo.
        echo set BACKUP_DIR=backups
        echo set DATETIME=%%date:~-4,4%%%%date:~-10,2%%%%date:~-7,2%%_%%time:~0,2%%%%time:~3,2%%%%time:~6,2%%
        echo set DATETIME=%%DATETIME: =0%%
        echo set BACKUP_FILE=backup_%%DATETIME%%
        echo.
        echo if not exist %%BACKUP_DIR%% mkdir %%BACKUP_DIR%%
        echo.
        echo if exist "database\keramikwerkstatt.db" ^(
        echo     copy "database\keramikwerkstatt.db" "%%BACKUP_DIR%%\%%BACKUP_FILE%%.db" ^>nul
        echo     echo ✓ Datenbank gesichert
        echo ^)
        echo.
        echo if exist "public\uploads" ^(
        echo     powershell Compress-Archive -Path "public\uploads" -DestinationPath "%%BACKUP_DIR%%\%%BACKUP_FILE%%_uploads.zip" -Force
        echo     echo ✓ Uploads gesichert
        echo ^)
        echo.
        echo if exist "invoices" ^(
        echo     powershell Compress-Archive -Path "invoices" -DestinationPath "%%BACKUP_DIR%%\%%BACKUP_FILE%%_invoices.zip" -Force
        echo     echo ✓ Rechnungen gesichert
        echo ^)
        echo.
        echo echo 🎉 Backup abgeschlossen: %%BACKUP_DIR%%\%%BACKUP_FILE%%
        echo pause
    ) > backup.bat
    
    call :print_success "Backup-Script erstellt (backup.bat)"
    goto :eof

:main
    echo Starte 1-Click Installation...
    echo.
    
    call :check_requirements
    call :setup_directories
    call :install_dependencies
    call :setup_database
    call :create_gitignore
    call :create_startup_script
    call :create_desktop_shortcut
    call :create_browser_opener
    call :create_backup_script
    
    echo.
    echo 🎉 ====================================
    echo    INSTALLATION ABGESCHLOSSEN!
    echo ==================================== 🎉
    echo.
    echo ✓ Keramikwerkstatt-Bestellsystem erfolgreich installiert!
    echo.
    echo 📋 Nächste Schritte:
    echo    1. Server starten: start.bat (oder npm start)
    echo    2. Browser öffnen: http://localhost:3000
    echo    3. Admin-Panel: http://localhost:3000/admin
    echo    4. Admin-Login: admin / admin123
    echo.
    echo 🛠️ Weitere Scripte:
    echo    • Backup erstellen: backup.bat
    echo    • Desktop-Verknüpfung auf dem Desktop
    echo.
    echo ⚠️ WICHTIG: Ändern Sie das Admin-Passwort nach der ersten Anmeldung!
    echo.
    
    set /p "START=Möchten Sie das System jetzt starten? [j/N]: "
    if /i "%START%"=="j" (
        echo Starte Server...
        start /b open-browser.bat
        start.bat
    ) else (
        echo System bereit! Starten Sie mit: start.bat
        pause
    )

endlocal
