const { Pool } = require("pg");

// Если есть DATABASE_URL (на Render), используем его, иначе локальную строку
const connectionString = process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/wt_lab8";

const pool = new Pool({
    connectionString,
    // Важно для Render (требуется SSL)
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

module.exports = pool;