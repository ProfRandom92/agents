const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Alle Produkte abrufen
  router.get('/', (req, res) => {
    const query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.is_active = 1
      ORDER BY p.created_at DESC
    `;
    
    db.all(query, [], (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    });
  });

  // Einzelnes Produkt abrufen
  router.get('/:id', (req, res) => {
    const query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.id = ? AND p.is_active = 1
    `;
    
    db.get(query, [req.params.id], (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        res.status(404).json({ error: 'Produkt nicht gefunden' });
        return;
      }
      res.json(row);
    });
  });

  // Produkte nach Kategorie
  router.get('/category/:categoryId', (req, res) => {
    const query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.category_id = ? AND p.is_active = 1
      ORDER BY p.name
    `;
    
    db.all(query, [req.params.categoryId], (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    });
  });

  // Neues Produkt erstellen (Admin)
  router.post('/', (req, res) => {
    const { name, description, price, category_id, stock_quantity, dimensions, weight, glazing, firing_temperature } = req.body;
    
    const query = `
      INSERT INTO products (name, description, price, category_id, stock_quantity, dimensions, weight, glazing, firing_temperature)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    db.run(query, [name, description, price, category_id, stock_quantity, dimensions, weight, glazing, firing_temperature], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Produkt erfolgreich erstellt' });
    });
  });

  // Produkt aktualisieren (Admin)
  router.put('/:id', (req, res) => {
    const { name, description, price, category_id, stock_quantity, dimensions, weight, glazing, firing_temperature } = req.body;
    
    const query = `
      UPDATE products 
      SET name = ?, description = ?, price = ?, category_id = ?, stock_quantity = ?, 
          dimensions = ?, weight = ?, glazing = ?, firing_temperature = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    
    db.run(query, [name, description, price, category_id, stock_quantity, dimensions, weight, glazing, firing_temperature, req.params.id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Produkt nicht gefunden' });
        return;
      }
      res.json({ message: 'Produkt erfolgreich aktualisiert' });
    });
  });

  // Produkt deaktivieren (Admin)
  router.delete('/:id', (req, res) => {
    const query = 'UPDATE products SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    
    db.run(query, [req.params.id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Produkt nicht gefunden' });
        return;
      }
      res.json({ message: 'Produkt erfolgreich deaktiviert' });
    });
  });

  // Lagerbestand aktualisieren
  router.patch('/:id/stock', (req, res) => {
    const { quantity } = req.body;
    
    const query = 'UPDATE products SET stock_quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    
    db.run(query, [quantity, req.params.id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Produkt nicht gefunden' });
        return;
      }
      res.json({ message: 'Lagerbestand erfolgreich aktualisiert' });
    });
  });

  return router;
};
