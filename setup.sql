-- إنشاء قاعدة البيانات
CREATE DATABASE IF NOT EXISTS secretary_bot;
USE secretary_bot;

-- جدول المستخدمين
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  telegram_id VARCHAR(100) NOT NULL UNIQUE,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  username VARCHAR(100),
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_telegram_id (telegram_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- جدول المعاملات
CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sequential_number VARCHAR(50) NOT NULL UNIQUE,
  transaction_type ENUM('بريد_صادر', 'بريد_وارد', 'مذكرة', 'طلب') NOT NULL,
  date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  subject VARCHAR(500) NOT NULL,
  related_entity VARCHAR(300),
  transaction_type_detail VARCHAR(300),
  description LONGTEXT,
  status ENUM('جديد', 'قيد_المراجعة', 'معلق', 'منجز', 'مرفوض') DEFAULT 'جديد',
  notes LONGTEXT,
  user_id VARCHAR(100) NOT NULL,
  pdf_file_id VARCHAR(300),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_sequential_number (sequential_number),
  INDEX idx_user_id (user_id),
  INDEX idx_transaction_type (transaction_type),
  INDEX idx_status (status),
  INDEX idx_date (date),
  FULLTEXT INDEX ft_subject (subject),
  FULLTEXT INDEX ft_description (description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- جدول الملفات المرفوعة
CREATE TABLE IF NOT EXISTS uploaded_files (
  id INT AUTO_INCREMENT PRIMARY KEY,
  file_id VARCHAR(300) NOT NULL UNIQUE,
  file_name VARCHAR(500) NOT NULL,
  file_size INT,
  mime_type VARCHAR(100),
  transaction_id INT NOT NULL,
  user_id VARCHAR(100) NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_transaction_id (transaction_id),
  INDEX idx_file_id (file_id),
  FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- جدول سجل العمليات
CREATE TABLE IF NOT EXISTS audit_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(100) NOT NULL,
  action VARCHAR(100) NOT NULL,
  transaction_id INT,
  details LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_transaction_id (transaction_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- جدول الإعدادات
CREATE TABLE IF NOT EXISTS settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  key_name VARCHAR(100) NOT NULL UNIQUE,
  value LONGTEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- إدراج الإعدادات الافتراضية
INSERT INTO settings (key_name, value) VALUES
  ('app_name', 'بوت إدارة السكرتارية'),
  ('app_version', '1.0.0'),
  ('max_file_size', '10485760'),
  ('supported_file_types', 'pdf,doc,docx,xls,xlsx')
ON DUPLICATE KEY UPDATE value = VALUES(value);
