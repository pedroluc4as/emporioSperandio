-- Identidade inicial. São defaults de projeto, não dados da antiga planilha.
INSERT INTO store_settings (setting_key, setting_value) VALUES
('store_name', 'Empório Sperandio'),
('store_active', 'true'),
('maintenance_message', 'Estamos preparando uma nova experiência. Voltamos em breve!'),
('brand_black', '#000000'),
('brand_gray', '#737373'),
('brand_white', '#FFFFFF'),
('brand_font', 'Boldonse'),
('body_font', 'Montserrat'),
('site_title', 'Empório Sperandio | Ofertas e promoções'),
('site_description', 'Encontre ofertas, promoções e cupons selecionados no Empório Sperandio.'),
('product_button_text', 'Ver oferta'),
('affiliate_disclosure', 'Este site pode receber comissão por compras realizadas por meio de links de afiliados, sem custo adicional para você.'),
('price_notice', 'Preços e disponibilidade podem mudar. Confira as condições na loja parceira.')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);
