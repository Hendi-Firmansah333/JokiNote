import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const useSsl = process.env.DB_SSL === 'true';

const sslConfig = useSsl
  ? {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true,
    }
  : undefined;

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'jokinote',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ...(sslConfig ? { ssl: sslConfig } : {}),
};

export const pool = mysql.createPool(dbConfig);

let initialized = false;

async function ensureColumn(conn, tableName, columnName, alterSql) {
  const [cols] = await conn.query(`SHOW COLUMNS FROM \`${tableName}\` LIKE ?`, [columnName]);
  if (cols.length === 0) {
    await conn.query(alterSql);
  }
}

/**
 * Ensures the MySQL/TiDB database and tables (`users`, `orders`, `templates`) exist.
 */
export async function initDatabase() {
  if (initialized) return;

  const bootstrapConn = await mysql.createConnection({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    ...(sslConfig ? { ssl: sslConfig } : {}),
  });

  try {
    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await bootstrapConn.query(`USE \`${dbConfig.database}\``);

    await bootstrapConn.query(`
      CREATE TABLE IF NOT EXISTS \`users\` (
        \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
        \`name\` VARCHAR(100) NOT NULL,
        \`email\` VARCHAR(150) NOT NULL,
        \`password_hash\` VARCHAR(255) NOT NULL,
        \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`uq_users_email\` (\`email\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await bootstrapConn.query(`
      CREATE TABLE IF NOT EXISTS \`orders\` (
        \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
        \`user_id\` INT UNSIGNED NULL,
        \`tahun\` SMALLINT UNSIGNED NOT NULL,
        \`bulan\` TINYINT UNSIGNED NOT NULL COMMENT '0 = Januari, 11 = Desember',
        \`nama\` VARCHAR(120) NOT NULL,
        \`sekolah\` VARCHAR(150) NOT NULL,
        \`jurusan\` VARCHAR(120) NOT NULL,
        \`harga\` INT UNSIGNED NOT NULL DEFAULT 0,
        \`status\` ENUM('Lunas', 'Belum Lunas') NOT NULL DEFAULT 'Belum Lunas',
        \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        INDEX \`idx_orders_user_id\` (\`user_id\`),
        INDEX \`idx_orders_tahun_bulan\` (\`tahun\`, \`bulan\`),
        INDEX \`idx_orders_status\` (\`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await bootstrapConn.query(`
      CREATE TABLE IF NOT EXISTS \`templates\` (
        \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
        \`user_id\` INT UNSIGNED NULL,
        \`title\` VARCHAR(150) NOT NULL,
        \`category\` VARCHAR(60) NOT NULL DEFAULT 'Umum',
        \`original_name\` VARCHAR(255) NOT NULL,
        \`stored_name\` VARCHAR(255) NOT NULL DEFAULT '',
        \`mime_type\` VARCHAR(120) NOT NULL DEFAULT 'application/octet-stream',
        \`file_size\` INT UNSIGNED NOT NULL DEFAULT 0,
        \`file_data\` LONGBLOB NULL,
        \`download_count\` INT UNSIGNED NOT NULL DEFAULT 0,
        \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        INDEX \`idx_templates_user_id\` (\`user_id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await ensureColumn(
      bootstrapConn,
      'orders',
      'user_id',
      'ALTER TABLE `orders` ADD COLUMN `user_id` INT UNSIGNED NULL AFTER `id`, ADD INDEX `idx_orders_user_id` (`user_id`)'
    );
    await ensureColumn(
      bootstrapConn,
      'templates',
      'user_id',
      'ALTER TABLE `templates` ADD COLUMN `user_id` INT UNSIGNED NULL AFTER `id`, ADD INDEX `idx_templates_user_id` (`user_id`)'
    );
    await ensureColumn(
      bootstrapConn,
      'templates',
      'file_data',
      'ALTER TABLE `templates` ADD COLUMN `file_data` LONGBLOB NULL AFTER `file_size`'
    );

    initialized = true;
  } finally {
    await bootstrapConn.end();
  }
}
