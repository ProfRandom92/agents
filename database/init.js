const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database('./database/keramikwerkstatt.db');

console.log('🗄️  Datenbank-Initialisierung gestartet...\n');

// Tabellen erstellen
db.serialize(() => {
  // Kategorien-Tabelle
  db.run(`CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Produkte-Tabelle
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category_id INTEGER,
    stock_quantity INTEGER DEFAULT 0,
    image_url TEXT,
    dimensions TEXT,
    weight DECIMAL(5,2),
    glazing TEXT,
    firing_temperature INTEGER,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories (id)
  )`);

  // Kunden-Tabelle
  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    address_street TEXT,
    address_city TEXT,
    address_postal_code TEXT,
    address_country TEXT DEFAULT 'Deutschland',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Bestellungen-Tabelle
  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    order_number TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'neu',
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_status TEXT DEFAULT 'ausstehend',
    payment_method TEXT,
    shipping_address_street TEXT,
    shipping_address_city TEXT,
    shipping_address_postal_code TEXT,
    shipping_address_country TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers (id)
  )`);

  // Bestellpositionen-Tabelle
  db.run(`CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders (id),
    FOREIGN KEY (product_id) REFERENCES products (id)
  )`);

  // Rechnungen-Tabelle
  db.run(`CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    invoice_number TEXT UNIQUE NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    status TEXT DEFAULT 'erstellt',
    pdf_path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders (id)
  )`);

  // Admin-Benutzer-Tabelle
  db.run(`CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    email TEXT,
    role TEXT DEFAULT 'admin',
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Standard-Kategorien einfügen
  const categories = [
    ['Vasen', 'Dekorative Vasen in verschiedenen Größen und Formen'],
    ['Tassen & Becher', 'Handgefertigte Kaffeetassen und Teebecher'],
    ['Teller & Schalen', 'Essgeschirr für den täglichen Gebrauch'],
    ['Töpfe & Pfanzen', 'Blumentöpfe und Pflanzgefäße'],
    ['Kunstobjekte', 'Einzigartige Keramik-Kunstwerke'],
    ['Lampen', 'Keramiklampen und Lampenschirme']
  ];

  const categoryStmt = db.prepare('INSERT OR IGNORE INTO categories (name, description) VALUES (?, ?)');
  categories.forEach(category => {
    categoryStmt.run(category);
  });
  categoryStmt.finalize();

  // Standard-Admin-Benutzer erstellen
  const adminPassword = bcrypt.hashSync('admin123', 10);
  db.run('INSERT OR IGNORE INTO admin_users (username, password_hash, email) VALUES (?, ?, ?)', 
    ['admin', adminPassword, 'admin@keramikwerkstatt.de']);

  // Beispiel-Produkte einfügen
  const sampleProducts = [
    ['Handgedrehte Vase "Natur"', 'Elegante Vase aus hochwertigem Steinzeug mit natürlicher Glasur', 45.00, 1, 5, null, '20cm x 15cm', 0.8, 'Naturglasur', 1250],
    ['Kaffeetasse "Morgenrot"', 'Robuste Tasse mit warmer, rötlicher Glasur - perfekt für den Morgenkaffee', 18.00, 2, 12, null, '9cm x 8cm', 0.3, 'Kupferrot', 1200],
    ['Suppenschale "Waldgrün"', 'Tiefe Schale mit erdiger, grüner Glasur für Suppen und Salate', 22.00, 3, 8, null, '18cm x 6cm', 0.5, 'Waldgrün', 1220],
    ['Blumentopf "Terra"', 'Klassischer Terrakotta-Topf mit Unterteller für Zimmerpflanzen', 28.00, 4, 15, null, '16cm x 14cm', 1.2, 'Unglasiert', 980],
    ['Skulptur "Welle"', 'Abstrakte Keramik-Skulptur inspiriert von Meereswellen', 120.00, 5, 2, null, '25cm x 20cm x 15cm', 2.5, 'Blaue Craquelé', 1280],
    ['Tischlampe "Luna"', 'Moderne Keramiklampe mit matter, weißer Glasur', 85.00, 6, 4, null, '30cm x 20cm', 1.8, 'Weiß matt', 1240]
  ];

  const productStmt = db.prepare(`INSERT OR IGNORE INTO products 
    (name, description, price, category_id, stock_quantity, image_url, dimensions, weight, glazing, firing_temperature) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  
  sampleProducts.forEach(product => {
    productStmt.run(product);
  });
  productStmt.finalize();

  console.log('✅ Tabellen erstellt');
  console.log('✅ Standard-Kategorien eingefügt');
  console.log('✅ Admin-Benutzer erstellt (admin / admin123)');
  console.log('✅ Beispiel-Produkte eingefügt');
  console.log('\n🎉 Datenbank-Initialisierung abgeschlossen!');
});

db.close();
