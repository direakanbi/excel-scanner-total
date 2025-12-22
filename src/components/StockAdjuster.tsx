import React, { useState } from 'react';
import { updateItemQuantity } from '../utils/db';
import type { InventoryItem } from '../utils/db';
import { Plus, Minus, X, Save } from 'lucide-react';

interface Props {
    item: InventoryItem;
    onClose: () => void;
    onUpdate: (newItem: InventoryItem) => void;
}

export const StockAdjuster: React.FC<Props> = ({ item, onClose, onUpdate }) => {
    const [quantity, setQuantity] = useState(item.quantity);
    const [customAmount, setCustomAmount] = useState<string>('1');

    const handleAdjust = async (amount: number) => {
        const newQty = quantity + amount;
        setQuantity(newQty);
    };

    const handleSave = async () => {
        const updatedItem = await updateItemQuantity(item.productType, quantity - item.quantity);
        if (updatedItem) {
            onUpdate(updatedItem);
        }
        onClose();
    };

    const handleCustomAdjust = (sign: 1 | -1) => {
        const amount = parseInt(customAmount) || 0;
        handleAdjust(amount * sign);
    }

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h2 className="text-lg font-bold text-gray-900 truncate pr-4">{item.productType}</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                <div className="p-6 flex flex-col items-center">
                    <div className="text-sm text-gray-500 mb-1">Current Quantity</div>
                    <div className="text-5xl font-bold text-blue-600 mb-8">{quantity}</div>

                    <div className="grid grid-cols-2 gap-4 w-full mb-6">
                        <button
                            onClick={() => handleAdjust(-1)}
                            className="flex items-center justify-center py-4 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors active:scale-95"
                        >
                            <Minus className="w-6 h-6 mr-2" />
                            <span className="font-semibold text-lg">-1</span>
                        </button>
                        <button
                            onClick={() => handleAdjust(1)}
                            className="flex items-center justify-center py-4 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition-colors active:scale-95"
                        >
                            <Plus className="w-6 h-6 mr-2" />
                            <span className="font-semibold text-lg">+1</span>
                        </button>
                    </div>

                    <div className="w-full bg-gray-50 p-4 rounded-xl mb-6">
                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Custom Adjustment</label>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                value={customAmount}
                                onChange={(e) => setCustomAmount(e.target.value)}
                                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Amount"
                            />
                            <button onClick={() => handleCustomAdjust(-1)} className="px-4 py-2 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200">-</button>
                            <button onClick={() => handleCustomAdjust(1)} className="px-4 py-2 bg-green-100 text-green-700 rounded-lg font-medium hover:bg-green-200">+</button>
                        </div>
                    </div>

                    <button
                        onClick={handleSave}
                        className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold text-lg shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center"
                    >
                        <Save className="w-5 h-5 mr-2" />
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};
