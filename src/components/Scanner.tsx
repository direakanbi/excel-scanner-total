import React from 'react';
import { useZxing } from 'react-zxing';
import { X } from 'lucide-react';

interface Props {
    onScan: (result: string) => void;
    onClose: () => void;
}

export const Scanner: React.FC<Props> = ({ onScan, onClose }) => {
    const { ref } = useZxing({
        onDecodeResult(result) {
            onScan(result.getText());
        },
    });

    return (
        <div className="fixed inset-0 bg-black z-50 flex flex-col">
            <div className="p-4 flex justify-between items-center text-white bg-black/50 absolute top-0 w-full z-10">
                <h2 className="text-lg font-semibold">Scan Barcode</h2>
                <button onClick={onClose} className="p-2 bg-white/20 rounded-full">
                    <X className="w-6 h-6" />
                </button>
            </div>

            <div className="flex-1 flex items-center justify-center bg-black relative overflow-hidden">
                <video ref={ref} className="w-full h-full object-cover" />
                <div className="absolute inset-0 border-2 border-white/50 pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-blue-500 rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]"></div>
                </div>
            </div>

            <div className="p-4 bg-black text-white text-center">
                <p className="text-sm text-gray-300">Point camera at a barcode</p>
            </div>
        </div>
    );
};
