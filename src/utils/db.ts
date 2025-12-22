import { openDB } from 'idb';
import type { DBSchema } from 'idb';

export interface InventoryItem {
    productType: string;
    quantity: number;
    barcode?: string;
    originalRowData: any;
    lastUpdated?: number;
}

interface InventoryDB extends DBSchema {
    items: {
        key: string;
        value: InventoryItem;
        indexes: { 'by-barcode': string };
    };
}

const DB_NAME = 'inventory-db';
const DB_VERSION = 2;

export const initDB = async () => {
    return openDB<InventoryDB>(DB_NAME, DB_VERSION, {
        upgrade(db, _oldVersion, _newVersion, transaction) {
            if (!db.objectStoreNames.contains('items')) {
                const store = db.createObjectStore('items', { keyPath: 'productType' });
                store.createIndex('by-barcode', 'barcode');
            } else {
                // Upgrade existing store if needed
                const store = transaction.objectStore('items');
                if (!store.indexNames.contains('by-barcode')) {
                    store.createIndex('by-barcode', 'barcode');
                }
            }
        },
    });
};

export const saveItems = async (items: InventoryItem[]) => {
    const db = await initDB();
    const tx = db.transaction('items', 'readwrite');
    const store = tx.objectStore('items');
    for (const item of items) {
        await store.put(item);
    }
    await tx.done;
};

export const getItems = async () => {
    const db = await initDB();
    return db.getAll('items');
};

export const updateItemQuantity = async (productType: string, change: number) => {
    const db = await initDB();
    const tx = db.transaction('items', 'readwrite');
    const store = tx.objectStore('items');
    const item = await store.get(productType);

    if (item) {
        item.quantity = (item.quantity || 0) + change;
        item.lastUpdated = Date.now();
        await store.put(item);
    }
    await tx.done;
    return item;
};

export const getItem = async (query: string) => {
    const db = await initDB();
    // Try direct match on Product Type
    const item = await db.get('items', query);
    if (item) return item;

    // Try match on Barcode Index
    const fromBarcode = await db.getFromIndex('items', 'by-barcode', query);
    return fromBarcode;
};

export const clearItems = async () => {
    const db = await initDB();
    await db.clear('items');
}
