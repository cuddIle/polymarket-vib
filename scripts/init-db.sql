-- Polymarket Clone Database Schema

CREATE TABLE users (
    id              SERIAL PRIMARY KEY,
    username        VARCHAR(50) UNIQUE NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    coins           DECIMAL(12, 2) NOT NULL DEFAULT 500.00,
    is_admin        BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_date DATE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_username ON users(username);

CREATE TABLE bets (
    id                  SERIAL PRIMARY KEY,
    title               VARCHAR(255) NOT NULL,
    description         TEXT NOT NULL DEFAULT '',
    labels              TEXT[] NOT NULL DEFAULT '{}',
    status              VARCHAR(20) NOT NULL DEFAULT 'open'
                        CHECK (status IN ('open', 'closed', 'resolved')),
    total_volume        DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    resolution_date     TIMESTAMPTZ,
    resolved_option_id  INTEGER,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bets_status ON bets(status);
CREATE INDEX idx_bets_labels ON bets USING GIN(labels);
CREATE INDEX idx_bets_created_at ON bets(created_at DESC);

CREATE TABLE bet_options (
    id              SERIAL PRIMARY KEY,
    bet_id          INTEGER NOT NULL REFERENCES bets(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    current_odds    DECIMAL(5, 2) NOT NULL DEFAULT 50.00,
    total_amount    DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bet_options_bet_id ON bet_options(bet_id);

CREATE TABLE user_bets (
    id               SERIAL PRIMARY KEY,
    user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    bet_id           INTEGER NOT NULL REFERENCES bets(id) ON DELETE CASCADE,
    option_id        INTEGER NOT NULL REFERENCES bet_options(id) ON DELETE CASCADE,
    amount           DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
    odds_at_time     DECIMAL(5, 2) NOT NULL,
    potential_payout DECIMAL(12, 2) NOT NULL,
    status           VARCHAR(20) NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending', 'won', 'lost')),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_bets_user_id ON user_bets(user_id);
CREATE INDEX idx_user_bets_bet_id ON user_bets(bet_id);
CREATE INDEX idx_user_bets_option_id ON user_bets(option_id);

CREATE TABLE suggestions (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    description     TEXT NOT NULL DEFAULT '',
    status          VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_notes     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_suggestions_user_id ON suggestions(user_id);
CREATE INDEX idx_suggestions_status ON suggestions(status);

CREATE TABLE bet_history (
    id              SERIAL PRIMARY KEY,
    bet_id          INTEGER NOT NULL REFERENCES bets(id) ON DELETE CASCADE,
    option_id       INTEGER NOT NULL REFERENCES bet_options(id) ON DELETE CASCADE,
    odds            DECIMAL(5, 2) NOT NULL,
    total_volume    DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    recorded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bet_history_bet_id ON bet_history(bet_id);
CREATE INDEX idx_bet_history_bet_time ON bet_history(bet_id, recorded_at);

ALTER TABLE bets
    ADD CONSTRAINT fk_bets_resolved_option
    FOREIGN KEY (resolved_option_id) REFERENCES bet_options(id);
