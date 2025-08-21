# 🏺 Keramikwerkstatt Bestellsystem

Ein vollständiges, lokal installierbares Online-Bestellsystem für Ihre Keramikwerkstatt mit automatischer Rechnungserstellung und Kundenverwaltung.

## ✨ Features

### 🛒 **Online-Shop**
- Produktkatalog mit Kategorien
- Erweiterte Produktsuche und Filter
- Warenkorb-Funktionalität
- Responsive Design für alle Geräte

### 📦 **Bestellabwicklung**
- Mehrstufiger Checkout-Prozess
- Automatische Bestellnummer-Generierung
- E-Mail-Benachrichtigungen
- Verschiedene Zahlungsarten (Rechnung, Vorkasse, Abholung)

### 🧾 **Rechnungswesen**
- Automatische PDF-Rechnungserstellung
- MwSt.-Berechnung (19%)
- Professionelle Rechnungsvorlagen
- Rechnungsarchivierung

### 👥 **Kundenverwaltung**
- Automatische Kundenregistrierung
- Bestellhistorie
- Adressverwaltung
- Kundenprofile

### 📊 **Admin-Dashboard**
- Übersichtliche Statistiken
- Produktverwaltung
- Bestellüberwachung
- Lagerverwaltung
- Kategorieverwaltung

### 🔒 **Sicherheit**
- Sichere Admin-Authentifizierung
- Session-Management
- Datenschutz-konform

## 🚀 Installation

### Voraussetzungen
- **Node.js** (Version 16 oder höher)
- **npm** (wird mit Node.js installiert)
- Windows, macOS oder Linux

### Schritt 1: Projekt herunterladen
```bash
# Repository klonen oder ZIP herunterladen
git clone <repository-url>
cd keramikwerkstatt-bestellsystem
```

### Schritt 2: Setup ausführen
```bash
# Setup-Script ausführen (erstellt Verzeichnisse)
node setup.js
```

### Schritt 3: Abhängigkeiten installieren
```bash
# Alle benötigten Module installieren
npm install
```

### Schritt 4: Datenbank initialisieren
```bash
# SQLite-Datenbank erstellen und mit Beispieldaten füllen
npm run init-db
```

### Schritt 5: Server starten
```bash
# Produktionsserver starten
npm start

# Oder für Entwicklung mit Auto-Reload
npm run dev
```

### Schritt 6: System aufrufen
Öffnen Sie Ihren Browser und gehen Sie zu:
- **Online-Shop**: http://localhost:3000
- **Admin-Panel**: http://localhost:3000/admin

## 🔑 Standard-Anmeldedaten

**Admin-Zugang:**
- Benutzername: `admin`
- Passwort: `admin123`

⚠️ **WICHTIG**: Ändern Sie diese Daten nach der ersten Anmeldung!

## 📁 Projektstruktur

```
keramikwerkstatt-bestellsystem/
├── 📂 database/              # Datenbank-Dateien
│   ├── init.js              # Datenbank-Initialisierung
│   └── keramikwerkstatt.db   # SQLite-Datenbank (wird erstellt)
├── 📂 public/               # Frontend-Dateien
│   ├── 📂 css/             # Stylesheets
│   ├── 📂 js/              # JavaScript-Dateien
│   ├── 📂 uploads/         # Produkt-Bilder
│   ├── index.html          # Startseite
│   ├── shop.html           # Shop-Seite
│   ├── checkout.html       # Kasse
│   └── admin.html          # Admin-Dashboard
├── 📂 routes/              # API-Routen
│   ├── products.js         # Produkt-APIs
│   ├── orders.js           # Bestellungs-APIs
│   ├── customers.js        # Kunden-APIs
│   ├── invoices.js         # Rechnungs-APIs
│   └── admin.js            # Admin-APIs
├── 📂 invoices/            # Generierte PDF-Rechnungen
├── server.js               # Haupt-Server
├── setup.js               # Setup-Script
└── package.json           # Projekt-Konfiguration
```

## 🛠️ Konfiguration

### Werkstatt-Informationen anpassen
Bearbeiten Sie die Datei `routes/admin.js` und `routes/invoices.js` um Ihre Werkstatt-Daten zu ändern:

```javascript
// In routes/admin.js - Zeile ~200
const settings = {
    workshop_name: 'Ihre Keramikwerkstatt',
    workshop_address: {
        street: 'Ihre Straße 123',
        city: 'Ihre Stadt',
        postal_code: '12345',
        country: 'Deutschland'
    },
    contact: {
        phone: '+49 123 456789',
        email: 'ihre@email.de'
    }
};
```

### Port ändern
Standardmäßig läuft der Server auf Port 3000. Zum Ändern:

```bash
# Umgebungsvariable setzen
PORT=8080 npm start
```

Oder in der `server.js` ändern:
```javascript
const PORT = process.env.PORT || 8080; // Ihr gewünschter Port
```

### MwSt.-Satz anpassen
In `database/init.js` und `routes/admin.js`:
```javascript
const taxRate = 0.19; // 19% MwSt. - nach Bedarf ändern
```

## 📋 Verwendung

### 🛒 **Für Kunden (Online-Shop)**

1. **Produkte durchstöbern**: Kategorien und Suchfunktion nutzen
2. **Warenkorb befüllen**: Gewünschte Artikel hinzufügen
3. **Zur Kasse gehen**: Kundendaten eingeben
4. **Bestellung abschließen**: Zahlungsart wählen und bestellen
5. **Bestätigung erhalten**: Bestellnummer notieren

### ⚙️ **Für Werkstatt-Besitzer (Admin)**

#### **Dashboard**
- Aktuelle Statistiken einsehen
- Neue Bestellungen überwachen
- Lagerbestand im Blick behalten

#### **Produktverwaltung**
- Neue Produkte hinzufügen
- Preise und Beschreibungen bearbeiten
- Lagerbestände aktualisieren
- Kategorien verwalten

#### **Bestellabwicklung**
1. Neue Bestellungen einsehen
2. Bestellstatus aktualisieren (neu → bestätigt → in Bearbeitung → versendet → geliefert)
3. Zahlungsstatus verfolgen
4. Rechnungen erstellen und versenden

#### **Rechnungen**
- Automatische PDF-Erstellung
- Rechnungen herunterladen
- Status verwalten (erstellt → versendet → bezahlt)

#### **Kunden**
- Kundenliste einsehen
- Bestellhistorie verfolgen
- Kontaktdaten verwalten

## 🔧 Erweiterte Konfiguration

### E-Mail-Versand einrichten
Für automatische E-Mail-Benachrichtigungen können Sie einen SMTP-Service integrieren:

```bash
npm install nodemailer
```

Dann in `server.js` konfigurieren.

### Bilder-Upload
Für Produktbilder können Sie die bereits eingerichtete Upload-Funktionalität erweitern oder externe Services nutzen.

### Backup-System
Regelmäßige Backups der SQLite-Datenbank:

```bash
# Einfaches Backup
cp database/keramikwerkstatt.db database/backup_$(date +%Y%m%d_%H%M%S).db
```

### SSL/HTTPS
Für Produktionsumgebungen sollten Sie SSL/HTTPS einrichten:

```bash
npm install https
```

## 🛡️ Sicherheit

### Admin-Passwort ändern
1. Im Admin-Panel anmelden
2. Zur Benutzerverwaltung gehen
3. Neues, sicheres Passwort setzen

### Datenbank-Sicherheit
- SQLite-Datei nur für Serverbenutzer lesbar machen
- Regelmäßige Backups erstellen
- Bei öffentlicher Installation Firewall-Regeln beachten

### Session-Sicherheit
In `server.js` den Session-Secret ändern:
```javascript
app.use(session({
  secret: 'ihr-geheimer-schluessel-hier', // Ändern Sie dies!
  // ...
}));
```

## 📊 Überwachung & Wartung

### Log-Dateien
Server-Logs werden in der Konsole ausgegeben. Für Produktionsumgebungen empfiehlt sich ein Logging-Framework.

### Performance
- SQLite ist für kleine bis mittlere Datenmengen optimiert
- Bei hohem Aufkommen auf PostgreSQL oder MySQL wechseln

### Updates
```bash
# Abhängigkeiten aktualisieren
npm update

# Datenbank-Schema-Updates (falls nötig)
npm run init-db
```

## 🐛 Fehlerbehebung

### Server startet nicht
```bash
# Port bereits belegt?
lsof -i :3000

# Abhängigkeiten neu installieren
rm -rf node_modules package-lock.json
npm install
```

### Datenbank-Probleme
```bash
# Datenbank neu erstellen
rm database/keramikwerkstatt.db
npm run init-db
```

### Permission-Fehler
```bash
# Verzeichnis-Rechte prüfen
chmod 755 database/ invoices/ public/uploads/
```

## 📝 Lizenz

MIT License - siehe LICENSE-Datei für Details.

## 🤝 Support

Bei Fragen oder Problemen:
1. README.md durchlesen
2. Issues im GitHub-Repository erstellen
3. Community-Forum besuchen

## 🚀 Roadmap

### Geplante Features
- [ ] E-Mail-Benachrichtigungen
- [ ] Erweiterte Berichtsfunktionen
- [ ] Mobile App
- [ ] Multi-Werkstatt-Support
- [ ] Lager-Scanner Integration
- [ ] Kundenbewertungen
- [ ] Newsletter-System

---

**🎉 Viel Erfolg mit Ihrem neuen Keramikwerkstatt-Bestellsystem!**

*Erstellt mit ❤️ für handwerkliche Betriebe*
