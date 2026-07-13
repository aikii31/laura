-- ================================
-- FERRETOCA | Sistema de Gestión de Inventarios y Catálogo Digital
-- Base de datos relacional (MySQL 8+ / compatible con MariaDB)
-- ================================

CREATE DATABASE IF NOT EXISTS FERRETOCA_INVENTARIO
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE FERRETOCA_INVENTARIO;

-- Tabla obligatoria
CREATE TABLE IF NOT EXISTS PRODUCTOS (
  codigo_producto VARCHAR(64) NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  categoria VARCHAR(120) NOT NULL,
  precio DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  cantidad_stock INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT pk_productos PRIMARY KEY (codigo_producto)
) ENGINE=InnoDB;

-- (Opcional) Índice por categoría para acelerar filtros
CREATE INDEX idx_productos_categoria ON PRODUCTOS (categoria);

