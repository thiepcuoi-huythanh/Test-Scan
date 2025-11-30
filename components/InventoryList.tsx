import React from 'react';
import { ScannedItem } from '../types';
import { Download, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';

interface InventoryListProps {
  items: ScannedItem[];
  onDelete: (id: string) => void;
  onExport: () => void;
}

export const InventoryList: React.FC<InventoryListProps> = ({ items, onDelete, onExport }) => {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400">
        <div className="text-4xl mb-2">📦</div>
        <p>No items scanned yet.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-4 px-1">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
          Inventory ({items.length})
        </h2>
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-brand-600 bg-brand-50 hover:bg-brand-100 rounded-lg dark:bg-slate-800 dark:text-brand-400 dark:hover:bg-slate-700 transition-colors"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pb-20">
        {items.map((item) => (
          <div 
            key={item.id} 
            className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-between group transition-all hover:shadow-md"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-slate-900 dark:text-white truncate">
                  {item.name}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
                  {item.category}
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                <span className="font-mono bg-slate-50 dark:bg-slate-900 px-1 rounded">{item.barcode}</span>
                <span>•</span>
                <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 ml-2">
              <div title={item.synced ? "Synced to Sheet" : "Not Synced"}>
                {item.synced ? (
                  <CheckCircle size={18} className="text-green-500" />
                ) : (
                  <AlertCircle size={18} className="text-slate-300 dark:text-slate-600" />
                )}
              </div>
              <button 
                onClick={() => onDelete(item.id)}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};