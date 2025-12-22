import React, { useState } from 'react';
import { parseExcel } from '../utils/excel';
import { saveItems } from '../utils/db';
import { Upload } from 'lucide-react';

interface Props {
    onUploadComplete: () => void;
}

export const ExcelUpload: React.FC<Props> = ({ onUploadComplete }) => {
    const [loading, setLoading] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setLoading(true);
            try {
                const items = await parseExcel(e.target.files[0]);
                await saveItems(items);
                onUploadComplete();
            } catch (error) {
                console.error('Error parsing excel:', error);
                alert('Failed to parse Excel file');
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:bg-gray-50 transition-colors">
            <label className="cursor-pointer flex flex-col items-center justify-center">
                <Upload className="w-12 h-12 text-gray-400 mb-2" />
                <span className="text-sm font-medium text-gray-900">
                    {loading ? 'Processing...' : 'Upload Excel Sheet'}
                </span>
                <input
                    type="file"
                    accept=".xlsx, .xls"
                    className="hidden"
                    onChange={handleFileChange}
                    disabled={loading}
                />
            </label>
        </div>
    );
};
