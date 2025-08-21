const express = require('express');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const moment = require('moment');
const router = express.Router();

module.exports = (db) => {
  // Alle Rechnungen abrufen
  router.get('/', (req, res) => {
    const query = `
      SELECT i.*, o.order_number, o.total_amount, 
             c.first_name, c.last_name, c.email
      FROM invoices i
      LEFT JOIN orders o ON i.order_id = o.id
      LEFT JOIN customers c ON o.customer_id = c.id
      ORDER BY i.created_at DESC
    `;
    
    db.all(query, [], (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    });
  });

  // Einzelne Rechnung abrufen
  router.get('/:id', (req, res) => {
    const query = `
      SELECT i.*, o.*, 
             c.first_name, c.last_name, c.email, c.phone,
             c.address_street, c.address_city, c.address_postal_code, c.address_country
      FROM invoices i
      LEFT JOIN orders o ON i.order_id = o.id
      LEFT JOIN customers c ON o.customer_id = c.id
      WHERE i.id = ?
    `;
    
    db.get(query, [req.params.id], (err, invoice) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!invoice) {
        res.status(404).json({ error: 'Rechnung nicht gefunden' });
        return;
      }
      
      // Bestellpositionen laden
      const itemsQuery = `
        SELECT oi.*, p.name as product_name, p.description
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `;
      
      db.all(itemsQuery, [invoice.order_id], (err, items) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        
        invoice.items = items;
        res.json(invoice);
      });
    });
  });

  // Rechnung für Bestellung erstellen
  router.post('/create/:orderId', (req, res) => {
    // Prüfen ob bereits eine Rechnung existiert
    db.get('SELECT id FROM invoices WHERE order_id = ?', [req.params.orderId], (err, existing) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      if (existing) {
        res.status(400).json({ error: 'Rechnung für diese Bestellung bereits vorhanden' });
        return;
      }
      
      // Bestelldaten abrufen
      const orderQuery = `
        SELECT o.*, c.first_name, c.last_name, c.email, c.phone,
               c.address_street, c.address_city, c.address_postal_code, c.address_country
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        WHERE o.id = ?
      `;
      
      db.get(orderQuery, [req.params.orderId], (err, order) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        if (!order) {
          res.status(404).json({ error: 'Bestellung nicht gefunden' });
          return;
        }
        
        // Rechnungsnummer generieren
        const invoiceNumber = 'RE-' + Date.now().toString().slice(-8);
        const issueDate = moment().format('YYYY-MM-DD');
        const dueDate = moment().add(14, 'days').format('YYYY-MM-DD');
        
        // Rechnung in Datenbank erstellen
        const insertQuery = `
          INSERT INTO invoices (order_id, invoice_number, issue_date, due_date, status)
          VALUES (?, ?, ?, ?, ?)
        `;
        
        db.run(insertQuery, [req.params.orderId, invoiceNumber, issueDate, dueDate, 'erstellt'], function(err) {
          if (err) {
            res.status(500).json({ error: err.message });
            return;
          }
          
          const invoiceId = this.lastID;
          
          // PDF erstellen
          generateInvoicePDF(db, invoiceId, order, (err, pdfPath) => {
            if (err) {
              res.status(500).json({ error: 'Fehler beim Erstellen der PDF: ' + err.message });
              return;
            }
            
            // PDF-Pfad in Datenbank speichern
            db.run('UPDATE invoices SET pdf_path = ? WHERE id = ?', [pdfPath, invoiceId], (err) => {
              if (err) {
                res.status(500).json({ error: err.message });
                return;
              }
              
              res.json({ 
                id: invoiceId, 
                invoice_number: invoiceNumber,
                pdf_path: pdfPath,
                message: 'Rechnung erfolgreich erstellt' 
              });
            });
          });
        });
      });
    });
  });

  // Rechnung als PDF herunterladen
  router.get('/:id/pdf', (req, res) => {
    db.get('SELECT pdf_path FROM invoices WHERE id = ?', [req.params.id], (err, invoice) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!invoice || !invoice.pdf_path) {
        res.status(404).json({ error: 'PDF nicht gefunden' });
        return;
      }
      
      const pdfPath = path.join(__dirname, '..', invoice.pdf_path);
      
      if (!fs.existsSync(pdfPath)) {
        res.status(404).json({ error: 'PDF-Datei nicht gefunden' });
        return;
      }
      
      res.download(pdfPath);
    });
  });

  // Rechnungsstatus aktualisieren
  router.patch('/:id/status', (req, res) => {
    const { status } = req.body;
    const validStatuses = ['erstellt', 'versendet', 'bezahlt', 'überfällig', 'storniert'];
    
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Ungültiger Status' });
      return;
    }
    
    const query = 'UPDATE invoices SET status = ? WHERE id = ?';
    
    db.run(query, [status, req.params.id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Rechnung nicht gefunden' });
        return;
      }
      res.json({ message: 'Rechnungsstatus erfolgreich aktualisiert' });
    });
  });

  return router;
};

// PDF-Generierung
function generateInvoicePDF(db, invoiceId, order, callback) {
  // Bestellpositionen abrufen
  const itemsQuery = `
    SELECT oi.*, p.name as product_name, p.description
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = ?
  `;
  
  db.all(itemsQuery, [order.id], (err, items) => {
    if (err) {
      callback(err);
      return;
    }
    
    // PDF erstellen
    const doc = new PDFDocument({ margin: 50 });
    const fileName = `rechnung-${order.order_number}.pdf`;
    const filePath = `invoices/${fileName}`;
    const fullPath = path.join(__dirname, '..', filePath);
    
    // Sicherstellen dass invoices-Verzeichnis existiert
    const invoicesDir = path.join(__dirname, '..', 'invoices');
    if (!fs.existsSync(invoicesDir)) {
      fs.mkdirSync(invoicesDir, { recursive: true });
    }
    
    doc.pipe(fs.createWriteStream(fullPath));
    
    // Header
    doc.fontSize(20).text('RECHNUNG', 50, 50);
    doc.fontSize(12).text('Keramikwerkstatt Alexander Kölnberger', 50, 80);
    doc.text('Werkstattstraße 123', 50, 95);
    doc.text('12345 Keramikstadt', 50, 110);
    doc.text('Tel: +49 123 456789', 50, 125);
    doc.text('Email: info@keramikwerkstatt.de', 50, 140);
    
    // Rechnungsinformationen
    doc.text(`Rechnungsnummer: RE-${Date.now().toString().slice(-8)}`, 350, 80);
    doc.text(`Bestellnummer: ${order.order_number}`, 350, 95);
    doc.text(`Rechnungsdatum: ${moment().format('DD.MM.YYYY')}`, 350, 110);
    doc.text(`Fälligkeitsdatum: ${moment().add(14, 'days').format('DD.MM.YYYY')}`, 350, 125);
    
    // Kunde
    doc.text('Rechnungsadresse:', 50, 180);
    doc.text(`${order.first_name} ${order.last_name}`, 50, 195);
    doc.text(`${order.address_street}`, 50, 210);
    doc.text(`${order.address_postal_code} ${order.address_city}`, 50, 225);
    doc.text(`${order.address_country}`, 50, 240);
    
    // Tabelle Header
    let yPosition = 300;
    doc.text('Pos.', 50, yPosition);
    doc.text('Artikel', 80, yPosition);
    doc.text('Anzahl', 300, yPosition);
    doc.text('Einzelpreis', 360, yPosition);
    doc.text('Gesamtpreis', 450, yPosition);
    
    // Linie unter Header
    doc.moveTo(50, yPosition + 15).lineTo(550, yPosition + 15).stroke();
    
    // Positionen
    yPosition += 30;
    items.forEach((item, index) => {
      doc.text((index + 1).toString(), 50, yPosition);
      doc.text(item.product_name, 80, yPosition);
      doc.text(item.quantity.toString(), 300, yPosition);
      doc.text(`${item.unit_price.toFixed(2)} €`, 360, yPosition);
      doc.text(`${item.total_price.toFixed(2)} €`, 450, yPosition);
      yPosition += 20;
    });
    
    // Summen
    yPosition += 20;
    doc.moveTo(350, yPosition).lineTo(550, yPosition).stroke();
    yPosition += 15;
    
    doc.text('Zwischensumme:', 350, yPosition);
    doc.text(`${order.subtotal.toFixed(2)} €`, 450, yPosition);
    yPosition += 15;
    
    doc.text('MwSt. (19%):', 350, yPosition);
    doc.text(`${order.tax_amount.toFixed(2)} €`, 450, yPosition);
    yPosition += 15;
    
    doc.fontSize(14).text('Gesamtbetrag:', 350, yPosition);
    doc.text(`${order.total_amount.toFixed(2)} €`, 450, yPosition);
    
    // Footer
    doc.fontSize(10).text('Vielen Dank für Ihren Einkauf!', 50, 700);
    doc.text('Zahlungsziel: 14 Tage netto', 50, 715);
    
    doc.end();
    
    callback(null, filePath);
  });
}
