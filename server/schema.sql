CREATE DATABASE IF NOT EXISTS `jokinote`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `jokinote`;

CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tahun` SMALLINT UNSIGNED NOT NULL,
  `bulan` TINYINT UNSIGNED NOT NULL COMMENT '0 = Januari, 11 = Desember',
  `nama` VARCHAR(120) NOT NULL,
  `sekolah` VARCHAR(150) NOT NULL,
  `jurusan` VARCHAR(120) NOT NULL,
  `harga` INT UNSIGNED NOT NULL DEFAULT 0,
  `status` ENUM('Lunas', 'Belum Lunas') NOT NULL DEFAULT 'Belum Lunas',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_orders_tahun_bulan` (`tahun`, `bulan`),
  INDEX `idx_orders_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `orders` (`tahun`, `bulan`, `nama`, `sekolah`, `jurusan`, `harga`, `status`) VALUES
  (2026, 11, 'Raka Pratama', 'SMKN 1 Bandung', 'RPL', 150000, 'Lunas'),
  (2026, 11, 'Siti Aisyah', 'Univ. Brawijaya', 'Manajemen', 250000, 'Belum Lunas'),
  (2026, 10, 'Dimas Saputra', 'SMAN 3 Surabaya', 'IPA', 120000, 'Lunas'),
  (2026, 9, 'Aulia Rahma', 'Polines Semarang', 'Akuntansi', 125000, 'Belum Lunas'),
  (2026, 8, 'Fajar Nugroho', 'SMAN 1 Yogyakarta', 'IPS', 205000, 'Lunas'),
  (2026, 6, 'Nadia Kusuma', 'MAN 2 Malang', 'IPA', 300000, 'Lunas'),
  (2026, 4, 'Bagas Aditya', 'SMKN 2 Depok', 'TKJ', 180000, 'Lunas'),
  (2026, 2, 'Citra Lestari', 'Univ. Padjadjaran', 'Ilmu Komunikasi', 275000, 'Lunas'),
  (2025, 11, 'Kevin Wijaya', 'SMAN 5 Bekasi', 'IPA', 160000, 'Lunas'),
  (2025, 9, 'Putri Melati', 'Univ. Diponegoro', 'Hukum', 240000, 'Lunas'),
  (2025, 5, 'Ilham Akbar', 'SMKN 4 Bogor', 'Multimedia', 140000, 'Belum Lunas');

CREATE TABLE IF NOT EXISTS `templates` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(150) NOT NULL,
  `category` VARCHAR(60) NOT NULL DEFAULT 'Umum',
  `original_name` VARCHAR(255) NOT NULL,
  `stored_name` VARCHAR(255) NOT NULL,
  `mime_type` VARCHAR(120) NOT NULL DEFAULT 'application/octet-stream',
  `file_size` INT UNSIGNED NOT NULL DEFAULT 0,
  `download_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
