import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

export const db = open({
    filename: ':memory:',
    driver: sqlite3.Database
});

export async function initializeDatabase() {
    const dbExec = await db;
    await dbExec.exec(`CREATE TABLE IF NOT EXISTS carts (
        product_id VARCHAR(255) PRIMARY KEY NOT NULL,
        name VARCHAR(255) NOT NULL,
        image_url VARCHAR(255) NOT NULL,
        price INTEGER NOT NULL,
        quantity INTEGER NOT NULL
    )`);
}

