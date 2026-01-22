import { db } from './sqliteService';
import { CartItem } from '@/types/CartItem';

export async function createCartItem(productId: string, name: string, imageUrl: string, price: number, quantity: number): Promise<void> {
    const dbExec = await db;
    await dbExec.run(`INSERT INTO carts (product_id, name, image_url, price, quantity) VALUES (?, ?, ?, ?, ?)`, [productId, name, imageUrl, price, quantity]);
}

export async function getCart(): Promise<CartItem[]> {
    const dbExec = await db;
    return await dbExec.all<CartItem[]>(`
        SELECT 
            product_id AS productId,
            name,
            image_url AS imageUrl,
            price, 
            quantity
        FROM carts
    `, []);
}

export async function getCartItemById(productId: string): Promise<CartItem | undefined> {
    const dbExec = await db;
    return await dbExec.get(`
        SELECT 
            product_id AS productId,
            name,
            image_url AS imageUrl,
            price, 
            quantity
        FROM carts WHERE product_id = ?
    `, [productId]);
}

export async function updateCartItem(productId: string, quantity: number): Promise<void> {
    const dbExec = await db;
    await dbExec.run(`UPDATE carts SET quantity = ? WHERE product_id = ?`, [quantity, productId]);
}

export async function deleteCartItem(productId: string): Promise<void> {
    const dbExec = await db;
    await dbExec.run(`DELETE FROM carts WHERE product_id = ?`, [productId]);
}