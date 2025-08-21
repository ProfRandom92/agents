const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Alle Kunden abrufen (Admin)
  router.get('/', (req, res) => {
    const query = 'SELECT * FROM customers ORDER BY created_at DESC';
    
    db.all(query, [], (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    });
  });

  // Einzelnen Kunden abrufen
  router.get('/:id', (req, res) => {
    const query = 'SELECT * FROM customers WHERE id = ?';
    
    db.get(query, [req.params.id], (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        res.status(404).json({ error: 'Kunde nicht gefunden' });
        return;
      }
      res.json(row);
    });
  });

  // Kunde nach E-Mail suchen
  router.get('/email/:email', (req, res) => {
    const query = 'SELECT * FROM customers WHERE email = ?';
    
    db.get(query, [req.params.email], (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(row || null);
    });
  });

  // Neuen Kunden erstellen
  router.post('/', (req, res) => {
    const { 
      first_name, last_name, email, phone,
      address_street, address_city, address_postal_code, address_country 
    } = req.body;
    
    // Prüfen ob E-Mail bereits existiert
    db.get('SELECT id FROM customers WHERE email = ?', [email], (err, existing) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      if (existing) {
        res.status(400).json({ error: 'E-Mail-Adresse bereits registriert' });
        return;
      }
      
      const query = `
        INSERT INTO customers (first_name, last_name, email, phone, address_street, address_city, address_postal_code, address_country)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      db.run(query, [first_name, last_name, email, phone, address_street, address_city, address_postal_code, address_country || 'Deutschland'], function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ id: this.lastID, message: 'Kunde erfolgreich erstellt' });
      });
    });
  });

  // Kundendaten aktualisieren
  router.put('/:id', (req, res) => {
    const { 
      first_name, last_name, email, phone,
      address_street, address_city, address_postal_code, address_country 
    } = req.body;
    
    const query = `
      UPDATE customers 
      SET first_name = ?, last_name = ?, email = ?, phone = ?, 
          address_street = ?, address_city = ?, address_postal_code = ?, address_country = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    
    db.run(query, [first_name, last_name, email, phone, address_street, address_city, address_postal_code, address_country, req.params.id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Kunde nicht gefunden' });
        return;
      }
      res.json({ message: 'Kundendaten erfolgreich aktualisiert' });
    });
  });

  // Kundenhistorie (Bestellungen)
  router.get('/:id/orders', (req, res) => {
    const query = `
      SELECT o.*, 
             COUNT(oi.id) as item_count,
             GROUP_CONCAT(p.name) as product_names
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE o.customer_id = ?
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `;
    
    db.all(query, [req.params.id], (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    });
  });

  // Kunde löschen (Admin)
  router.delete('/:id', (req, res) => {
    // Prüfen ob Kunde Bestellungen hat
    db.get('SELECT COUNT(*) as order_count FROM orders WHERE customer_id = ?', [req.params.id], (err, result) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      if (result.order_count > 0) {
        res.status(400).json({ error: 'Kunde kann nicht gelöscht werden - hat bestehende Bestellungen' });
        return;
      }
      
      const query = 'DELETE FROM customers WHERE id = ?';
      
      db.run(query, [req.params.id], function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        if (this.changes === 0) {
          res.status(404).json({ error: 'Kunde nicht gefunden' });
          return;
        }
        res.json({ message: 'Kunde erfolgreich gelöscht' });
      });
    });
  });

  return router;
};
