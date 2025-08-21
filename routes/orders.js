const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

module.exports = (db) => {
  // Alle Bestellungen abrufen (Admin)
  router.get('/', (req, res) => {
    const query = `
      SELECT o.*, 
             c.first_name, c.last_name, c.email,
             COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `;
    
    db.all(query, [], (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    });
  });

  // Einzelne Bestellung abrufen
  router.get('/:id', (req, res) => {
    const orderQuery = `
      SELECT o.*, 
             c.first_name, c.last_name, c.email, c.phone
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      WHERE o.id = ?
    `;
    
    const itemsQuery = `
      SELECT oi.*, p.name as product_name, p.description
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `;
    
    db.get(orderQuery, [req.params.id], (err, order) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!order) {
        res.status(404).json({ error: 'Bestellung nicht gefunden' });
        return;
      }
      
      db.all(itemsQuery, [req.params.id], (err, items) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        
        order.items = items;
        res.json(order);
      });
    });
  });

  // Neue Bestellung erstellen
  router.post('/', (req, res) => {
    const { customer_id, items, shipping_address, payment_method, notes } = req.body;
    
    if (!customer_id || !items || items.length === 0) {
      res.status(400).json({ error: 'Kunde und Artikel sind erforderlich' });
      return;
    }
    
    // Bestellnummer generieren
    const orderNumber = 'KW-' + Date.now().toString().slice(-8);
    
    db.serialize(() => {
      db.run('BEGIN TRANSACTION');
      
      // Subtotal und Steuern berechnen
      let subtotal = 0;
      const taxRate = 0.19; // 19% MwSt
      
      // Preise für alle Artikel abrufen
      const productIds = items.map(item => item.product_id);
      const placeholders = productIds.map(() => '?').join(',');
      
      db.all(`SELECT id, price, stock_quantity FROM products WHERE id IN (${placeholders})`, productIds, (err, products) => {
        if (err) {
          db.run('ROLLBACK');
          res.status(500).json({ error: err.message });
          return;
        }
        
        // Lagerbestand prüfen und Subtotal berechnen
        for (let item of items) {
          const product = products.find(p => p.id === item.product_id);
          if (!product) {
            db.run('ROLLBACK');
            res.status(400).json({ error: `Produkt mit ID ${item.product_id} nicht gefunden` });
            return;
          }
          if (product.stock_quantity < item.quantity) {
            db.run('ROLLBACK');
            res.status(400).json({ error: `Nicht genügend Lagerbestand für Produkt ${product.id}` });
            return;
          }
          subtotal += product.price * item.quantity;
        }
        
        const taxAmount = subtotal * taxRate;
        const totalAmount = subtotal + taxAmount;
        
        // Bestellung erstellen
        const orderQuery = `
          INSERT INTO orders (customer_id, order_number, subtotal, tax_amount, total_amount, 
                             payment_method, shipping_address_street, shipping_address_city, 
                             shipping_address_postal_code, shipping_address_country, notes)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        db.run(orderQuery, [
          customer_id, orderNumber, subtotal, taxAmount, totalAmount,
          payment_method, 
          shipping_address?.street, shipping_address?.city, 
          shipping_address?.postal_code, shipping_address?.country || 'Deutschland',
          notes
        ], function(err) {
          if (err) {
            db.run('ROLLBACK');
            res.status(500).json({ error: err.message });
            return;
          }
          
          const orderId = this.lastID;
          
          // Bestellpositionen einfügen und Lagerbestand reduzieren
          const itemQuery = 'INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)';
          const stockQuery = 'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?';
          
          let itemsProcessed = 0;
          
          items.forEach(item => {
            const product = products.find(p => p.id === item.product_id);
            const itemTotal = product.price * item.quantity;
            
            db.run(itemQuery, [orderId, item.product_id, item.quantity, product.price, itemTotal], (err) => {
              if (err) {
                db.run('ROLLBACK');
                res.status(500).json({ error: err.message });
                return;
              }
              
              // Lagerbestand reduzieren
              db.run(stockQuery, [item.quantity, item.product_id], (err) => {
                if (err) {
                  db.run('ROLLBACK');
                  res.status(500).json({ error: err.message });
                  return;
                }
                
                itemsProcessed++;
                if (itemsProcessed === items.length) {
                  db.run('COMMIT');
                  res.json({ 
                    id: orderId, 
                    order_number: orderNumber,
                    total_amount: totalAmount,
                    message: 'Bestellung erfolgreich erstellt' 
                  });
                }
              });
            });
          });
        });
      });
    });
  });

  // Bestellstatus aktualisieren
  router.patch('/:id/status', (req, res) => {
    const { status } = req.body;
    const validStatuses = ['neu', 'bestätigt', 'in_bearbeitung', 'versendet', 'geliefert', 'storniert'];
    
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Ungültiger Status' });
      return;
    }
    
    const query = 'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    
    db.run(query, [status, req.params.id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Bestellung nicht gefunden' });
        return;
      }
      res.json({ message: 'Bestellstatus erfolgreich aktualisiert' });
    });
  });

  // Zahlungsstatus aktualisieren
  router.patch('/:id/payment', (req, res) => {
    const { payment_status } = req.body;
    const validPaymentStatuses = ['ausstehend', 'bezahlt', 'storniert', 'rückerstattet'];
    
    if (!validPaymentStatuses.includes(payment_status)) {
      res.status(400).json({ error: 'Ungültiger Zahlungsstatus' });
      return;
    }
    
    const query = 'UPDATE orders SET payment_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    
    db.run(query, [payment_status, req.params.id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Bestellung nicht gefunden' });
        return;
      }
      res.json({ message: 'Zahlungsstatus erfolgreich aktualisiert' });
    });
  });

  // Bestellung stornieren
  router.patch('/:id/cancel', (req, res) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION');
      
      // Bestellpositionen abrufen um Lagerbestand zurückzusetzen
      const itemsQuery = 'SELECT product_id, quantity FROM order_items WHERE order_id = ?';
      
      db.all(itemsQuery, [req.params.id], (err, items) => {
        if (err) {
          db.run('ROLLBACK');
          res.status(500).json({ error: err.message });
          return;
        }
        
        // Bestellung stornieren
        const orderQuery = 'UPDATE orders SET status = "storniert", updated_at = CURRENT_TIMESTAMP WHERE id = ?';
        
        db.run(orderQuery, [req.params.id], function(err) {
          if (err) {
            db.run('ROLLBACK');
            res.status(500).json({ error: err.message });
            return;
          }
          
          if (this.changes === 0) {
            db.run('ROLLBACK');
            res.status(404).json({ error: 'Bestellung nicht gefunden' });
            return;
          }
          
          // Lagerbestand zurücksetzen
          let itemsProcessed = 0;
          
          if (items.length === 0) {
            db.run('COMMIT');
            res.json({ message: 'Bestellung erfolgreich storniert' });
            return;
          }
          
          items.forEach(item => {
            const stockQuery = 'UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?';
            
            db.run(stockQuery, [item.quantity, item.product_id], (err) => {
              if (err) {
                db.run('ROLLBACK');
                res.status(500).json({ error: err.message });
                return;
              }
              
              itemsProcessed++;
              if (itemsProcessed === items.length) {
                db.run('COMMIT');
                res.json({ message: 'Bestellung erfolgreich storniert und Lagerbestand wiederhergestellt' });
              }
            });
          });
        });
      });
    });
  });

  return router;
};
