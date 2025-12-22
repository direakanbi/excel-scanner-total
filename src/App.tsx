import { useState } from 'react';
import { ExcelUpload } from './components/ExcelUpload';
import { InventoryList } from './components/InventoryList';
import { Scanner } from './components/Scanner';
import { StockAdjuster } from './components/StockAdjuster';
import { getItems, getItem, clearItems } from './utils/db';
import type { InventoryItem } from './utils/db';
import { exportExcel } from './utils/excel';
import { Scan, Trash2, FileSpreadsheet } from 'lucide-react';
import './App.css';

function App() {
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleScan = async (code: string) => {
    // Try to find item by product type (exact match for now)
    // In a real app, we might need fuzzy search or a lookup table
    const item = await getItem(code);
    if (item) {
      setSelectedItem(item);
      setShowScanner(false);
    } else {
      alert(`Item "${code}" not found in inventory.`);
      // Optional: Allow adding new item?
      setShowScanner(false);
    }
  };

  const handleExport = async () => {
    const items = await getItems();
    if (items.length === 0) {
      alert('No items to export.');
      return;
    }
    exportExcel(items);
  };

  const handleClear = async () => {
    if (confirm('Are you sure you want to clear all inventory data? This cannot be undone.')) {
      await clearItems();
      setRefreshTrigger(prev => prev + 1);
      alert('Inventory cleared.');
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white shadow-sm p-4 sticky top-0 z-10">
        <div className="flex justify-between items-center max-w-md mx-auto">
          <h1 className="text-xl font-bold text-gray-900 flex items-center">
            <Scan className="w-6 h-6 mr-2 text-blue-600" />
            InvScan
          </h1>
          <div className="flex gap-2">
            <button onClick={handleClear} className="p-2 text-red-500 hover:bg-red-50 rounded-full" title="Clear Data">
              <Trash2 className="w-5 h-5" />
            </button>
            <button onClick={handleExport} className="p-2 text-green-600 hover:bg-green-50 rounded-full" title="Export Excel">
              <FileSpreadsheet className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-6">
        {/* Upload Section */}
        <section>
          <ExcelUpload onUploadComplete={() => setRefreshTrigger(prev => prev + 1)} />
        </section>

        {/* Actions */}
        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={() => setShowScanner(true)}
            className="flex items-center justify-center p-6 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all"
          >
            <Scan className="w-8 h-8 mr-3" />
            <span className="text-xl font-semibold">Scan Item</span>
          </button>
        </div>

        {/* Inventory List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[400px]">
          <div className="p-4 border-b border-gray-100 bg-gray-50">
            <h2 className="font-semibold text-gray-700">Inventory</h2>
          </div>
          <InventoryList
            key={refreshTrigger}
            onItemClick={(item) => setSelectedItem(item)}
          />
        </div>
      </main>

      {/* Modals */}
      {showScanner && (
        <Scanner
          onScan={handleScan}
          onClose={() => setShowScanner(false)}
        />
      )}

      {selectedItem && (
        <StockAdjuster
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onUpdate={() => setRefreshTrigger(prev => prev + 1)}
        />
      )}
    </div>
  );
}

export default App;
