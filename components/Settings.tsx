import React from 'react';
import { AppSettings } from '../types';
import { HelpCircle, ExternalLink } from 'lucide-react';

interface SettingsProps {
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
  const [formData, setFormData] = React.useState<AppSettings>(settings);
  const [showHelp, setShowHelp] = React.useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="h-full overflow-y-auto pb-20">
      <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white">Settings</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 dark:text-white">Google Sheet Integration</h3>
            <button 
              type="button"
              onClick={() => setShowHelp(!showHelp)}
              className="text-brand-600 dark:text-brand-400 flex items-center gap-1 text-sm hover:underline"
            >
              <HelpCircle size={16} /> How to setup
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Apps Script Webhook URL
              </label>
              <input
                type="url"
                name="googleSheetWebhookUrl"
                value={formData.googleSheetWebhookUrl}
                onChange={handleChange}
                placeholder="https://script.google.com/macros/s/..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all text-sm"
              />
              <p className="text-xs text-slate-500 mt-2">
                Paste your deployed Google Apps Script Web App URL here to auto-sync scans.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="autoSync"
                name="autoSync"
                checked={formData.autoSync}
                onChange={handleChange}
                className="w-4 h-4 text-brand-600 rounded focus:ring-brand-500 border-gray-300"
              />
              <label htmlFor="autoSync" className="text-sm text-slate-700 dark:text-slate-300">
                Automatically sync after scanning
              </label>
            </div>
          </div>
        </div>

        {showHelp && (
          <div className="bg-brand-50 dark:bg-slate-800/50 p-4 rounded-xl text-sm space-y-3 border border-brand-100 dark:border-slate-700">
            <h4 className="font-bold text-brand-800 dark:text-brand-300">Setup Instructions</h4>
            <ol className="list-decimal pl-5 space-y-2 text-slate-700 dark:text-slate-300">
              <li>Open a new Google Sheet.</li>
              <li>Go to <strong>Extensions {'>'} Apps Script</strong>.</li>
              <li>Paste the code below into the editor:
                <pre className="bg-slate-800 text-slate-100 p-2 rounded mt-1 text-xs overflow-x-auto select-all">
{`function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([data.timestamp, data.barcode, data.name, data.category]);
  return ContentService.createTextOutput("Success");
}`}
                </pre>
              </li>
              <li>Click <strong>Deploy {'>'} New deployment</strong>.</li>
              <li>Select <strong>Web app</strong>.</li>
              <li>Set <strong>Who has access</strong> to <strong>Anyone</strong>.</li>
              <li>Click <strong>Deploy</strong> and copy the URL.</li>
            </ol>
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-brand-600 hover:bg-brand-700 text-white font-medium py-2.5 rounded-xl transition-colors shadow-sm active:scale-[0.99] transform"
        >
          Save Settings
        </button>
      </form>
      
      <div className="mt-8 p-4 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-center">
        <p className="text-xs text-slate-500">
          Powered by Gemini 2.5 Flash for intelligent product identification.
        </p>
      </div>
    </div>
  );
};