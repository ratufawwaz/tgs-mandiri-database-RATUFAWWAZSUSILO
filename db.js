const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./perpustakaan.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS buku (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    judul TEXT NOT NULL,
    penulis TEXT NOT NULL,
    tahun INTEGER NOT NULL
  )`);

  const stmt = db.prepare("INSERT INTO buku (judul, penulis, tahun) VALUES (?, ?, ?)");
  const bukuData = [
    ['Petualangan Ratu', 'Ratu Fawwaz', 2023],
    ['Rahasia Bunga', 'Bunga', 2022],
    ['Cerita Munifah', 'Munifah', 2024],
    ['Lembar Hidup Ratu', 'Ratu Fawwaz', 2025],
    ['Bunga di Musim Semi', 'Bunga', 2021],
    ['Kisah Munifah', 'Munifah', 2023]
  ];
  for (const b of bukuData) {
    stmt.run(b);
  }
  stmt.finalize();
});

module.exports = db;