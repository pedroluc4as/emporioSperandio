-- Empório Sperandio | MySQL 8.4
-- Executado automaticamente apenas quando o volume do MySQL é criado pela primeira vez.

CREATE TABLE IF NOT EXISTS categories (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(140) NOT NULL,
    parent_id BIGINT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_categories_slug (slug),
    KEY ix_categories_parent_id (parent_id),
    CONSTRAINT fk_categories_parent FOREIGN KEY (parent_id)
        REFERENCES categories (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS products (
    id BIGINT NOT NULL AUTO_INCREMENT,
    product_type VARCHAR(20) NOT NULL DEFAULT 'PHYSICAL',
    platform VARCHAR(100) NULL,
    category_id BIGINT NULL,
    subcategory_id BIGINT NULL,
    name VARCHAR(220) NOT NULL,
    description TEXT NULL,
    price DECIMAL(10,2) NOT NULL,
    promotional_price DECIMAL(10,2) NULL,
    coupon VARCHAR(100) NULL,
    offer_valid_until DATE NULL,
    affiliate_url TEXT NOT NULL,
    button_text VARCHAR(80) NULL,
    video_url TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INT NOT NULL DEFAULT 9999,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY ix_products_active_sort (is_active, sort_order),
    KEY ix_products_featured_active (is_featured, is_active),
    KEY ix_products_category (category_id, subcategory_id),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id)
        REFERENCES categories (id) ON DELETE SET NULL,
    CONSTRAINT fk_products_subcategory FOREIGN KEY (subcategory_id)
        REFERENCES categories (id) ON DELETE SET NULL,
    CONSTRAINT chk_products_price_nonnegative CHECK (price >= 0),
    CONSTRAINT chk_products_promo_nonnegative CHECK (promotional_price IS NULL OR promotional_price >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS product_images (
    id BIGINT NOT NULL AUTO_INCREMENT,
    product_id BIGINT NOT NULL,
    image_url TEXT NOT NULL,
    position INT NOT NULL DEFAULT 1,
    alt_text VARCHAR(220) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_product_images_position (product_id, position),
    CONSTRAINT fk_product_images_product FOREIGN KEY (product_id)
        REFERENCES products (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS store_settings (
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS affiliate_clicks (
    id BIGINT NOT NULL AUTO_INCREMENT,
    product_id BIGINT NULL,
    product_name VARCHAR(220) NOT NULL,
    category_name VARCHAR(120) NULL,
    platform VARCHAR(100) NULL,
    destination_url TEXT NOT NULL,
    referrer TEXT NULL,
    utm_source VARCHAR(255) NULL,
    utm_medium VARCHAR(255) NULL,
    utm_campaign VARCHAR(255) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY ix_affiliate_clicks_created_at (created_at),
    KEY ix_affiliate_clicks_product_id (product_id),
    CONSTRAINT fk_affiliate_clicks_product FOREIGN KEY (product_id)
        REFERENCES products (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
