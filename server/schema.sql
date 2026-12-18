CREATE DATABASE IF NOT EXISTS `jokinote`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `jokinote`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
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
  INDEX `idx_orders_user_id` (`user_id`),
  INDEX `idx_orders_tahun_bulan` (`tahun`, `bulan`),
  INDEX `idx_orders_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `templates` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `title` VARCHAR(150) NOT NULL,
  `category` VARCHAR(60) NOT NULL DEFAULT 'Umum',
  `original_name` VARCHAR(255) NOT NULL,
  `stored_name` VARCHAR(255) NOT NULL DEFAULT '',
  `mime_type` VARCHAR(120) NOT NULL DEFAULT 'application/octet-stream',
  `file_size` INT UNSIGNED NOT NULL DEFAULT 0,
  `file_data` LONGBLOB NULL,
  `download_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_templates_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
