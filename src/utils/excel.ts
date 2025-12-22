import * as XLSX from 'xlsx';
import type { InventoryItem } from './db';

export const parseExcel = async (file: File): Promise<InventoryItem[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(sheet);

                const items: InventoryItem[] = jsonData.map((row: any) => {
                    // Try to find product type and quantity columns
                    // Heuristic: 'Product Type', 'Item Name', 'Description' for name
                    // 'Quantity', 'Qty', 'Count' for quantity

                    const keys = Object.keys(row);
                    const nameKey = keys.find(k => /product|item|name|desc/i.test(k)) || keys[0];
                    const qtyKey = keys.find(k => /qty|quantity|count|stock/i.test(k));
                    // Look for barcode column
                    const barcodeKey = keys.find(k => /barcode|code|upc|ean|sku/i.test(k));

                    return {
                        productType: String(row[nameKey] || 'Unknown'),
                        quantity: qtyKey ? Number(row[qtyKey] || 0) : 0,
                        barcode: barcodeKey ? String(row[barcodeKey]) : undefined,
                        originalRowData: row,
                    };
                });

                resolve(items);
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsBinaryString(file);
    });
};

export const exportExcel = (items: InventoryItem[]) => {
    // Merge current quantity back into originalRowData
    const exportData = items.map(item => {
        const row = { ...item.originalRowData };
        // Find the quantity key again to update it
        const keys = Object.keys(row);
        const qtyKey = keys.find(k => /qty|quantity|count|stock/i.test(k));
        if (qtyKey) {
            row[qtyKey] = item.quantity;
        } else {
            // If no quantity column existed, add one
            row['Quantity'] = item.quantity;
        }
        return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory');
    XLSX.writeFile(workbook, `inventory_update_${new Date().toISOString().split('T')[0]}.xlsx`);
};
