import React, { useState, useEffect, useCallback } from 'react';
import { Scan, List, Settings as SettingsIcon, Zap } from 'lucide-react';
import { Scanner } from './components/Scanner';
import { InventoryList } from './components/InventoryList';
import { Settings } from './components/Settings';
import { AppView, ScannedItem, AppSettings } from './types';
import { identifyProduct } from './services/gemini';
import { syncItemToSheet } from './services/sheets';

// Mock audio for feedback
const beep = () => {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = 800;
  gain.gain.value = 0.1;
  osc.start();
  setTimeout(() => osc.stop(), 100);
};

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.SCANNER);
  const [items, setItems] = useState<ScannedItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({
    googleSheetWebhookUrl: '',
    autoSync: false,
  });

  // Load state from local storage on mount
  useEffect(() => {
    const savedItems = localStorage.getItem('scannedItems');
    const savedSettings = localStorage.getItem('appSettings');
    if (savedItems) setItems(JSON.parse(savedItems));
    if (savedSettings) setSettings(JSON.parse(savedSettings));
  }, []);

  // Save state to local storage when changed
  useEffect(() => {
    localStorage.setItem('scannedItems', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
  }, [settings]);

  const handleScan = useCallback(async (barcode: string) => {
    // Prevent double scanning of the same barcode within a short window if needed
    // For now, we allow it but you might want to debounce.
    beep();
    setIsProcessing(true);

    try {
      // 1. Identify with Gemini
      const productInfo = await identifyProduct(barcode);
      
      const newItem: ScannedItem = {
        id: crypto.randomUUID(),
        barcode,
        timestamp: new Date().toISOString(),
        name: productInfo.name,
        category: productInfo.category,
        confidence: 0.9,
        synced: false
      };

      // 2. Optimistic Update
      setItems(prev => [newItem, ...prev]);

      // 3. Sync to Sheet if enabled
      if (settings.autoSync && settings.googleSheetWebhookUrl) {
        syncItemToSheet(newItem, settings.googleSheetWebhookUrl).then(success => {
          if (success) {
            setItems(currentItems => 
              currentItems.map(i => i.id === newItem.id ? { ...i, synced: true } : i)
            );
          }
        });
      }

      // Switch to list view briefly or stay? 
      // User might want to scan multiple. Let's show a toast or just stay.
      // For this UX, we'll just vibrate and stay in scanner, but update the "Recent scan" indicator (omitted for brevity, list view shows it).

    } catch (error) {
      console.error("Scan processing error", error);
    } finally {
      setIsProcessing(false);
    }
  }, [settings]);

  const handleDelete = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const handleExport = () => {
    const headers = ['Timestamp', 'Barcode', 'Name', 'Category', 'Synced'];
    const csvContent = [
      headers.join(','),
      ...items.map(i => [
        `"${i.timestamp}"`,
        `"${i.barcode}"`,
        `"${i.name.replace(/"/g, '""')}"`,
        `"${i.category.replace(/"/g, '""')}"`,
        i.synced ? 'Yes' : 'No'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `inventory_scan_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSettingsSave = (newSettings: AppSettings) => {
    setSettings(newSettings);
    // Try to sync unsynced items
    if (newSettings.googleSheetWebhookUrl) {
      items.filter(i => !i.synced).forEach(item => {
        syncItemToSheet(item, newSettings.googleSheetWebhookUrl).then(success => {
           if (success) {
            setItems(prev => prev.map(i => i.id === item.id ? { ...i, synced: true } : i));
           }
        });
      });
    }
    // Stay on settings or go back?
  };

  return (
    <div className="flex flex-col h-screen max-w-lg mx-auto bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
      {/* Header */}
      <header className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-brand-500 rounded-lg text-white">
            <Zap size={20} fill="currentColor" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-purple-600">
            GeminiScan
          </h1>
        </div>
        <div className="text-xs font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md text-slate-500">
          {items.length} Items
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative bg-slate-50 dark:bg-slate-950/50">
        <div className="absolute inset-0 p-4 overflow-y-auto">
          {currentView === AppView.SCANNER && (
            <div className="flex flex-col items-center justify-center h-full space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Scan Barcode</h2>
                <p className="text-slate-500 dark:text-slate-400">Point camera at a UPC or QR code</p>
              </div>
              <div className="w-full">
                <Scanner onScan={handleScan} isProcessing={isProcessing} />
              </div>
              {items.length > 0 && (
                <div className="w-full max-w-md bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 animate-in fade-in slide-in-from-bottom-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400 font-bold mb-2">Last Scanned</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-slate-900 dark:text-white">{items[0].name}</div>
                      <div className="text-sm text-slate-500">{items[0].barcode}</div>
                    </div>
                    <span className="text-xs bg-brand-100 text-brand-700 px-2 py-1 rounded-full dark:bg-brand-900/30 dark:text-brand-300">
                      {items[0].category}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentView === AppView.LIST && (
            <InventoryList items={items} onDelete={handleDelete} onExport={handleExport} />
          )}

          {currentView === AppView.SETTINGS && (
            <Settings settings={settings} onSave={handleSettingsSave} />
          )}
        </div>
      </main>

      {/* Navigation */}
      <nav className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-3 safe-area-pb">
        <div className="flex justify-around items-center">
          <button
            onClick={() => setCurrentView(AppView.SCANNER)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
              currentView === AppView.SCANNER 
                ? 'text-brand-600 bg-brand-50 dark:bg-slate-800 dark:text-brand-400' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Scan size={24} />
            <span className="text-xs font-medium">Scan</span>
          </button>
          
          <button
            onClick={() => setCurrentView(AppView.LIST)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
              currentView === AppView.LIST 
                ? 'text-brand-600 bg-brand-50 dark:bg-slate-800 dark:text-brand-400' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <List size={24} />
            <span className="text-xs font-medium">List</span>
          </button>
          
          <button
            onClick={() => setCurrentView(AppView.SETTINGS)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
              currentView === AppView.SETTINGS 
                ? 'text-brand-600 bg-brand-50 dark:bg-slate-800 dark:text-brand-400' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <SettingsIcon size={24} />
            <span className="text-xs font-medium">Settings</span>
          </button>
        </div>
      </nav>
    </div>
  );
}