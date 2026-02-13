-- Seed data for development

-- Admin user (password: admin123)
INSERT INTO users (username, password_hash, coins, is_admin)
VALUES ('admin', '$2a$10$0uvPbk.pRcwamF4O42iKgun7PLzsPQ/JXZcfj01LZgF633p/LWKoe', 10000.00, TRUE);

-- Sample bets
INSERT INTO bets (title, description, labels, status, total_volume, resolution_date) VALUES
('Will Bitcoin exceed $150K by end of 2026?', 'This market resolves YES if the price of Bitcoin (BTC) on any major exchange exceeds $150,000 USD at any point before December 31, 2026 23:59 UTC.', '{crypto,finance}', 'open', 2450.00, '2026-12-31T23:59:00Z'),
('Will AI pass the Turing Test in 2026?', 'Resolves YES if a credible, peer-reviewed study published in 2026 demonstrates an AI system passing a standard Turing Test with >70% of human judges fooled.', '{technology,AI}', 'open', 1800.00, '2026-12-31T23:59:00Z'),
('Will it rain in Tel Aviv tomorrow?', 'Resolves YES if the Israel Meteorological Service records any rainfall (>0.1mm) in Tel Aviv on the specified date.', '{weather,local}', 'open', 320.00, '2026-02-12T23:59:00Z'),
('Next FIFA World Cup winner?', 'Which national team will win the 2026 FIFA World Cup? Resolves to the winning team.', '{sports,football}', 'open', 5600.00, '2026-07-19T23:59:00Z'),
('Will SpaceX land on Mars by 2028?', 'Resolves YES if SpaceX successfully lands any spacecraft (crewed or uncrewed) on the surface of Mars before January 1, 2028.', '{technology,space}', 'open', 890.00, '2027-12-31T23:59:00Z'),
('Will the S&P 500 reach 7000 in 2026?', 'Resolves YES if the S&P 500 index closes at or above 7000 on any trading day in 2026.', '{finance,stocks}', 'open', 3200.00, '2026-12-31T23:59:00Z');

-- Options for Bitcoin bet
INSERT INTO bet_options (bet_id, title, current_odds, total_amount) VALUES
(1, 'Yes', 62.00, 1519.00),
(1, 'No', 38.00, 931.00);

-- Options for AI Turing Test
INSERT INTO bet_options (bet_id, title, current_odds, total_amount) VALUES
(2, 'Yes', 25.00, 450.00),
(2, 'No', 75.00, 1350.00);

-- Options for rain
INSERT INTO bet_options (bet_id, title, current_odds, total_amount) VALUES
(3, 'Yes', 40.00, 128.00),
(3, 'No', 60.00, 192.00);

-- Options for FIFA (multi-option)
INSERT INTO bet_options (bet_id, title, current_odds, total_amount) VALUES
(4, 'Brazil', 22.00, 1232.00),
(4, 'France', 20.00, 1120.00),
(4, 'Argentina', 18.00, 1008.00),
(4, 'Germany', 15.00, 840.00),
(4, 'England', 12.00, 672.00),
(4, 'Other', 13.00, 728.00);

-- Options for SpaceX Mars
INSERT INTO bet_options (bet_id, title, current_odds, total_amount) VALUES
(5, 'Yes', 15.00, 133.50),
(5, 'No', 85.00, 756.50);

-- Options for S&P 500
INSERT INTO bet_options (bet_id, title, current_odds, total_amount) VALUES
(6, 'Yes', 55.00, 1760.00),
(6, 'No', 45.00, 1440.00);

-- Sample bet history for charts (Bitcoin bet)
INSERT INTO bet_history (bet_id, option_id, odds, total_volume, recorded_at) VALUES
(1, 1, 50.00, 100.00, NOW() - INTERVAL '7 days'),
(1, 2, 50.00, 100.00, NOW() - INTERVAL '7 days'),
(1, 1, 52.00, 300.00, NOW() - INTERVAL '6 days'),
(1, 2, 48.00, 300.00, NOW() - INTERVAL '6 days'),
(1, 1, 55.00, 600.00, NOW() - INTERVAL '5 days'),
(1, 2, 45.00, 600.00, NOW() - INTERVAL '5 days'),
(1, 1, 58.00, 1000.00, NOW() - INTERVAL '4 days'),
(1, 2, 42.00, 1000.00, NOW() - INTERVAL '4 days'),
(1, 1, 56.00, 1500.00, NOW() - INTERVAL '3 days'),
(1, 2, 44.00, 1500.00, NOW() - INTERVAL '3 days'),
(1, 1, 60.00, 2000.00, NOW() - INTERVAL '2 days'),
(1, 2, 40.00, 2000.00, NOW() - INTERVAL '2 days'),
(1, 1, 62.00, 2450.00, NOW() - INTERVAL '1 day'),
(1, 2, 38.00, 2450.00, NOW() - INTERVAL '1 day');
