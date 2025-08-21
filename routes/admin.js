const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();

module.exports = (db) => {
  // Admin-Login
  router.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
      res.status(400).json({ error: 'Benutzername und Passwort erforderlich' });
      return;
    }
    
    const query = 'SELECT * FROM admin_users WHERE username = ? AND is_active = 1';
    
    db.get(query, [username], (err, user) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        res.status(401).json({ error: 'Ungültige Anmeldedaten' });
        return;
      }
      
      // Session setzen
      req.session.adminUser = {
        id: user.id,
        username: user.username,
        role: user.role
      };
      
      res.json({ 
        message: 'Erfolgreich angemeldet',
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        }
      });
    });
  });

  // Admin-Logout
  router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        res.status(500).json({ error: 'Fehler beim Abmelden' });
        return;
      }
      res.json({ message: 'Erfolgreich abgemeldet' });
    });
  });

  // Dashboard-Statistiken
  router.get('/dashboard', isAuthenticated, (req, res) => {
    const queries = {
      totalOrders: 'SELECT COUNT(*) as count FROM orders',
      totalRevenue: 'SELECT SUM(total_amount) as total FROM orders WHERE payment_status = "bezahlt"',
      totalCustomers: 'SELECT COUNT(*) as count FROM customers',
      totalProducts: 'SELECT COUNT(*) as count FROM products WHERE is_active = 1',
      pendingOrders: 'SELECT COUNT(*) as count FROM orders WHERE status = "neu"',
      lowStockProducts: 'SELECT COUNT(*) as count FROM products WHERE stock_quantity <= 5 AND is_active = 1',
      recentOrders: `
        SELECT o.id, o.order_number, o.total_amount, o.status, o.created_at,
               c.first_name, c.last_name
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        ORDER BY o.created_at DESC
        LIMIT 10
      `,
      monthlyRevenue: `
        SELECT 
          strftime('%Y-%m', created_at) as month,
          SUM(total_amount) as revenue,
          COUNT(*) as order_count
        FROM orders 
        WHERE payment_status = "bezahlt"
        AND created_at >= date('now', '-12 months')
        GROUP BY strftime('%Y-%m', created_at)
        ORDER BY month
      `
    };
    
    const results = {};
    let completedQueries = 0;
    const totalQueries = Object.keys(queries).length;
    
    Object.entries(queries).forEach(([key, query]) => {
      db.all(query, [], (err, rows) => {
        if (err) {
          results[key] = { error: err.message };
        } else {
          results[key] = rows.length === 1 && rows[0].count !== undefined ? rows[0] : rows;
        }
        
        completedQueries++;
        if (completedQueries === totalQueries) {
          res.json(results);
        }
      });
    });
  });

  // Kategorien verwalten
  router.get('/categories', isAuthenticated, (req, res) => {
    const query = 'SELECT * FROM categories ORDER BY name';
    
    db.all(query, [], (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    });
  });

  router.post('/categories', isAuthenticated, (req, res) => {
    const { name, description } = req.body;
    
    if (!name) {
      res.status(400).json({ error: 'Name ist erforderlich' });
      return;
    }
    
    const query = 'INSERT INTO categories (name, description) VALUES (?, ?)';
    
    db.run(query, [name, description], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          res.status(400).json({ error: 'Kategorie existiert bereits' });
        } else {
          res.status(500).json({ error: err.message });
        }
        return;
      }
      res.json({ id: this.lastID, message: 'Kategorie erfolgreich erstellt' });
    });
  });

  router.put('/categories/:id', isAuthenticated, (req, res) => {
    const { name, description } = req.body;
    
    if (!name) {
      res.status(400).json({ error: 'Name ist erforderlich' });
      return;
    }
    
    const query = 'UPDATE categories SET name = ?, description = ? WHERE id = ?';
    
    db.run(query, [name, description, req.params.id], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          res.status(400).json({ error: 'Kategorie existiert bereits' });
        } else {
          res.status(500).json({ error: err.message });
        }
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Kategorie nicht gefunden' });
        return;
      }
      res.json({ message: 'Kategorie erfolgreich aktualisiert' });
    });
  });

  router.delete('/categories/:id', isAuthenticated, (req, res) => {
    // Prüfen ob Kategorie verwendet wird
    db.get('SELECT COUNT(*) as count FROM products WHERE category_id = ?', [req.params.id], (err, result) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      if (result.count > 0) {
        res.status(400).json({ error: 'Kategorie kann nicht gelöscht werden - wird von Produkten verwendet' });
        return;
      }
      
      const query = 'DELETE FROM categories WHERE id = ?';
      
      db.run(query, [req.params.id], function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        if (this.changes === 0) {
          res.status(404).json({ error: 'Kategorie nicht gefunden' });
          return;
        }
        res.json({ message: 'Kategorie erfolgreich gelöscht' });
      });
    });
  });

  // Backup erstellen
  router.post('/backup', isAuthenticated, (req, res) => {
    const backupQuery = `
      SELECT 'INSERT INTO ' || name || ' (' || 
             GROUP_CONCAT('"' || name || '"') || ') VALUES ' ||
             GROUP_CONCAT('(' || GROUP_CONCAT(quote(value)) || ')') || ';'
      FROM (
        SELECT m.name, p.name, p.value
        FROM sqlite_master m
        JOIN pragma_table_info(m.name) p
        WHERE m.type = 'table' AND m.name NOT LIKE 'sqlite_%'
      )
      GROUP BY m.name
    `;
    
    db.all(backupQuery, [], (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      const backupData = {
        created_at: new Date().toISOString(),
        tables: rows
      };
      
      res.json(backupData);
    });
  });

  // Einstellungen
  router.get('/settings', isAuthenticated, (req, res) => {
    const settings = {
      tax_rate: 0.19,
      currency: 'EUR',
      default_payment_terms: 14,
      workshop_name: 'Keramikwerkstatt Alexander Kölnberger',
      workshop_address: {
        street: 'Werkstattstraße 123',
        city: 'Keramikstadt',
        postal_code: '12345',
        country: 'Deutschland'
      },
      contact: {
        phone: '+49 123 456789',
        email: 'info@keramikwerkstatt.de'
      }
    };
    
    res.json(settings);
  });

  return router;
};

// Middleware für Authentifizierung
function isAuthenticated(req, res, next) {
  if (!req.session.adminUser) {
    res.status(401).json({ error: 'Nicht authentifiziert' });
    return;
  }
  next();
}
