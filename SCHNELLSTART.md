# 🏺 Keramikwerkstatt - 1-Click Installation & Schnellstart

## 🚀 Sofort starten (1-Click)

### Automatische Installation

```bash
# 1. Repository herunterladen/entpacken
# 2. In das Projektverzeichnis wechseln
cd keramikwerkstatt-bestellsystem

# 3. 1-Click Installation starten
./install          # Universal (alle Plattformen)
# ODER
./install.sh       # Linux/macOS
# ODER  
install.bat        # Windows
# ODER
node install.js    # Cross-Platform mit Node.js
```

Das war's! 🎉

## ⚡ Nach der Installation

### System starten
```bash
./start.sh         # Linux/macOS
start.bat          # Windows  
npm start          # Alle Plattformen
```

### URLs aufrufen
- **Online-Shop**: http://localhost:3000
- **Admin-Panel**: http://localhost:3000/admin

### Admin-Login
- **Benutzername**: `admin`
- **Passwort**: `admin123`

⚠️ **WICHTIG**: Passwort nach erster Anmeldung ändern!

## 🛠️ Weitere Befehle

### Backup erstellen
```bash
./backup.sh        # Linux/macOS
backup.bat         # Windows
node backup.js     # Alle Plattformen
```

### Datenbank zurücksetzen
```bash
npm run init-db
```

### Server stoppen
```
Ctrl+C im Terminal
```

## 📋 Was wurde installiert?

### ✅ Vollständiges Bestellsystem
- **Online-Shop** mit Produktkatalog
- **Warenkorb** und Checkout-Prozess
- **Admin-Dashboard** für Verwaltung
- **Automatische Rechnungserstellung** (PDF)
- **Kundenverwaltung** mit Historie
- **Lagerverwaltung** mit Bestandsführung

### ✅ Beispieldaten
- **6 Kategorien**: Vasen, Tassen, Teller, Töpfe, Kunst, Lampen
- **6 Beispielprodukte** mit Preisen und Beschreibungen
- **Admin-Benutzer**: admin / admin123

### ✅ Automatische Scripts
- **Start-Scripts** für alle Plattformen
- **Backup-System** für Datensicherung
- **Desktop-Verknüpfungen** (wo unterstützt)

## 🎯 Erste Schritte nach Installation

### 1. System testen
1. Server starten
2. http://localhost:3000 aufrufen
3. Durch den Shop browsen
4. Testbestellung aufgeben

### 2. Admin-Bereich erkunden
1. http://localhost:3000/admin aufrufen
2. Mit `admin` / `admin123` anmelden
3. Dashboard ansehen
4. **Passwort ändern!**

### 3. Eigene Produkte hinzufügen
1. Im Admin zu "Produkte" gehen
2. "Neues Produkt" klicken
3. Produktdaten eingeben
4. Speichern

### 4. Erste Bestellung bearbeiten
1. Testbestellung im Shop aufgeben
2. Im Admin unter "Bestellungen" ansehen
3. Status ändern (bestätigt → in Bearbeitung → versendet)
4. Rechnung erstellen

## 🔧 Anpassungen

### Werkstatt-Daten ändern
Bearbeiten Sie diese Dateien:
- `routes/admin.js` (Zeile ~200)
- `routes/invoices.js` (PDF-Generierung)

### Design anpassen
- `public/css/styles.css` - Haupt-Stylesheet
- `public/css/admin.css` - Admin-Bereich

### Port ändern
```bash
PORT=8080 npm start
```

## 🛡️ Sicherheit

### Sofort nach Installation:
1. ✅ Admin-Passwort ändern
2. ✅ Session-Secret ändern (in `server.js`)
3. ✅ Regelmäßige Backups einrichten

### Für Produktionsumgebungen:
- SSL/HTTPS einrichten
- Firewall konfigurieren
- Benutzer-Rechte beschränken

## 📊 System-Anforderungen

### Minimal:
- **Node.js 16+** 
- **2 GB RAM**
- **500 MB Festplatte**

### Empfohlen:
- **Node.js 18+**
- **4 GB RAM** 
- **2 GB Festplatte**

## ❓ Häufige Probleme

### Port bereits belegt
```bash
lsof -i :3000           # Prüfen wer Port 3000 nutzt
PORT=8080 npm start     # Anderen Port verwenden
```

### Permission-Fehler
```bash
chmod +x install.sh start.sh backup.sh
```

### Datenbank-Probleme
```bash
rm database/keramikwerkstatt.db
npm run init-db
```

### Module nicht gefunden
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📞 Support

### Dokumentation
- `README.md` - Vollständige Dokumentation
- `SCHNELLSTART.md` - Diese Datei

### Hilfe bei Problemen
1. README.md durchlesen
2. GitHub Issues erstellen
3. Community-Forum besuchen

## ���� Das war's!

Ihr Keramikwerkstatt-Bestellsystem ist jetzt einsatzbereit!

**Viel Erfolg beim Verkaufen Ihrer handgefertigten Keramikwaren! 🏺**

---

*Erstellt mit ❤️ für Handwerksbetriebe*
