const express = require('express');
const bodyParser = require('body-parser');
const db = require('./db'); // file db.js SQLite
const Joi = require('joi');

const app = express();
app.use(bodyParser.json());

// Schema validasi buku
const bukuSchema = Joi.object({
  judul: Joi.string().min(1).required(),
  penulis: Joi.string().min(1).required(),
  tahun: Joi.number().integer().min(1000).max(new Date().getFullYear()).required()
});

// GET semua buku
app.get('/buku', (req, res) => {
  db.all('SELECT * FROM buku', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// GET buku berdasarkan ID
app.get('/buku/:id', (req, res) => {
  db.get('SELECT * FROM buku WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Buku tidak ditemukan' });
    res.json(row);
  });
});

// POST tambah buku baru
app.post('/buku', (req, res) => {
  const { error, value } = bukuSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const { judul, penulis, tahun } = value;
  db.run(
    'INSERT INTO buku (judul, penulis, tahun) VALUES (?, ?, ?)',
    [judul, penulis, tahun],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, judul, penulis, tahun });
    }
  );
});

// PUT update buku
app.put('/buku/:id', (req, res) => {
  const { error, value } = bukuSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const { judul, penulis, tahun } = value;
  db.run(
    'UPDATE buku SET judul = ?, penulis = ?, tahun = ? WHERE id = ?',
    [judul, penulis, tahun, req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Buku tidak ditemukan' });
      res.json({ id: req.params.id, judul, penulis, tahun });
    }
  );
});

// DELETE hapus buku
app.delete('/buku/:id', (req, res) => {
  db.run('DELETE FROM buku WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Buku tidak ditemukan' });
    res.json({ message: 'Buku berhasil dihapus' });
  });
});

// Jalankan server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server Perpustakaan Cecan Nusput berjalan di port ${PORT}`);
});