-- Seed Script for Local Cloudflare D1 Database

-- Password for demo user (demo@example.com) is "password123" hashed with PBKDF2
INSERT INTO users (id, email, password_hash, name, created_at)
VALUES (
    'usr_demo_1001',
    'demo@example.com',
    '831a2bd64b8a2455b8ef3fa4cbb8f45a05ec363162fbdb9ee5bdc4b18c64bb9c:86edbcf52467d58a', -- PBKDF2 hash:salt demo
    'Alex Rivera',
    CURRENT_TIMESTAMP
) ON CONFLICT(id) DO NOTHING;

INSERT INTO notes (id, user_id, title, content, category, is_favorite, image_key, image_url, created_at, updated_at)
VALUES 
(
    'note_1001',
    'usr_demo_1001',
    '🚀 Cloudflare Architecture Notes',
    'Built entirely on the edge using Workers, D1 SQL Database, and R2 Object Storage. Ultra low latency!',
    'Architecture',
    1,
    NULL,
    NULL,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'note_1002',
    'usr_demo_1001',
    '🎨 UI & Theme Checklist',
    'Ensure dark mode palette utilizes sleek zinc/slate tones, glassmorphic cards, smooth modal dialog transitions, and crisp typography.',
    'Design',
    1,
    NULL,
    NULL,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'note_1003',
    'usr_demo_1001',
    '🔐 Edge Authentication Strategy',
    'Utilize Web Crypto API (PBKDF2 SHA-256) inside Cloudflare Workers to verify JWT tokens natively without Node.js dependencies.',
    'Security',
    0,
    NULL,
    NULL,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
)
ON CONFLICT(id) DO NOTHING;
