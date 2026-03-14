const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function runMigration() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Create migrations table if it doesn't exist
        await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        executed_at TIMESTAMP DEFAULT NOW()
      )
    `);

        // Get all migration files
        const migrationsDir = path.join(__dirname, '..', 'migrations');
        const files = fs.readdirSync(migrationsDir)
            .filter(f => f.endsWith('.sql'))
            .sort();

        console.log(`Found ${files.length} migration files`);

        // Get already executed migrations
        const { rows: executedMigrations } = await client.query(
            'SELECT name FROM migrations ORDER BY id'
        );
        const executedNames = new Set(executedMigrations.map(r => r.name));

        // Run new migrations
        for (const file of files) {
            if (!executedNames.has(file)) {
                console.log(`Running migration: ${file}`);

                const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
                await client.query(sql);

                await client.query(
                    'INSERT INTO migrations (name) VALUES ($1)',
                    [file]
                );

                console.log(`✓ Migration ${file} completed`);
            } else {
                console.log(`- Migration ${file} already executed`);
            }
        }

        await client.query('COMMIT');
        console.log('All migrations completed successfully');

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Migration failed:', error);
        process.exit(1);
    } finally {
        client.release();
        await pool.end();
    }
}

runMigration().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});