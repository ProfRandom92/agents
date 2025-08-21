const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const session = require('express-session');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Session-Konfiguration
app.use(session({
  secret: 'keramikwerkstatt-secret-key',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // Für lokale Entwicklung
}));

// Datenbankverbindung
const db = new sqlite3.Database('./database/keramikwerkstatt.db', (err) => {
  if (err) {
    console.error('Fehler beim Öffnen der Datenbank:', err.message);
  } else {
    console.log('✅ Verbindung zur SQLite-Datenbank hergestellt');
  }
});

// Routes importieren
const productRoutes = require('./routes/products')(db);
const orderRoutes = require('./routes/orders')(db);
const customerRoutes = require('./routes/customers')(db);
const invoiceRoutes = require('./routes/invoices')(db);
const adminRoutes = require('./routes/admin')(db);

// API-Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/admin', adminRoutes);

// Frontend-Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/shop', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'shop.html'));
});

app.get('/checkout', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'checkout.html'));
});

// Server starten
app.listen(PORT, () => {
  console.log(`🚀 Keramikwerkstatt-Bestellsystem läuft auf http://localhost:${PORT}`);
  console.log(`📊 Admin-Panel: http://localhost:${PORT}/admin`);
  console.log(`🛒 Online-Shop: http://localhost:${PORT}/shop`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🔄 Server wird beendet...');
  db.close((err) => {
    if (err) {
      console.error('Fehler beim Schließen der Datenbank:', err.message);
    } else {
      console.log('✅ Datenbankverbindung geschlossen');
    }
  });
  process.exit(0);
});
