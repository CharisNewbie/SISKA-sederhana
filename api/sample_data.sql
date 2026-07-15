USE db_universitas;

INSERT INTO mahasiswa (nim, nama, program_studi, semester, ipk) VALUES
('A12345', 'Budi Santoso', 'Teknik Informatika', 6, 3.75),
('A12346', 'Siti Rahmawati', 'Sistem Informasi', 4, 3.50),
('A12347', 'Ahmad Hidayat', 'Teknik Informatika', 8, 2.85),
('A12348', 'Dewi Lestari', 'Manajemen Informatika', 2, 3.90),
('A12349', 'Rudi Hermawan', 'Sistem Informasi', 6, 3.20);

INSERT INTO nilai_akademik (mahasiswa_id, mata_kuliah, nilai) VALUES
(1, 'Pemrograman Mobile', 'A'),
(1, 'Basis Data', 'B+'),
(1, 'Struktur Data', 'A-'),
(2, 'Pemrograman Web', 'A'),
(2, 'Analisis Sistem', 'B+'),
(5, 'Jaringan Komputer', 'B'),
(5, 'Sistem Operasi', 'C+');
