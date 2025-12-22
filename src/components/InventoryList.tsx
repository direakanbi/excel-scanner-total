import React, { useEffect, useState } from 'react';
import { getItems } from '../utils/db';
import type { InventoryItem } from '../utils/db';
import { Search } from 'lucide-react';

interface Props {
    onItemClick: (item: InventoryItem) => void;
}

export const InventoryList: React.FC<Props> = ({ onItemClick }) => {
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        loadItems();
    }, []);

    const loadItems = async () => {
        const data = await getItems();
        setItems(data);
    };

    const filteredItems = items.filter(item =>
        item.productType.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 bg-white shadow-sm sticky top-0 z-10">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search inventory..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    />
                </div>
                <div className="mt-2 text-sm text-gray-500">
                    {items.length} items total
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {filteredItems.map((item) => (
                    <div
                        key={item.productType}
                        onClick={() => onItemClick(item)}
                        className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 active:bg-gray-50 cursor-pointer flex justify-between items-center"
                    >
                        <div>
                            <h3 className="font-medium text-gray-900">{item.productType}</h3>
                            <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                        </div>
                        <div className="text-blue-600 font-semibold">
                            {item.quantity}
                        </div>
                    </div>
                ))}
                {filteredItems.length === 0 && (
                    <div className="text-center text-gray-500 mt-10">
                        No items found
                    </div>
                )}
            </div>
        </div>
    );
};
