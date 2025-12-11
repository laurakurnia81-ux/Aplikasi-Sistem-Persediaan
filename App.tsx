import React, { useState, useEffect } from 'react';
import { INITIAL_ITEMS, MOCK_POS } from './constants';
import { Item, Transaction } from './types';
import { Save, XCircle, Package, CheckCircle, AlertCircle, Database, Search, ArrowRight, FileText } from 'lucide-react';

const App: React.FC = () => {
  // Database State (Simulated)
  const [inventory, setInventory] = useState<Item[]>(INITIAL_ITEMS);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Form State
  const [formData, setFormData] = useState({
    kode_transaksi: '',
    kode_po: '',
    tgl_terima: new Date().toISOString().split('T')[0],
    kode_barang: '',
    stok_masuk: ''
  });

  // UI State
  const [lookupItem, setLookupItem] = useState<Item | null>(null);
  const [poStatus, setPoStatus] = useState<'IDLE' | 'VALID' | 'INVALID'>('IDLE');
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  // Effect: Real-time Item Lookup [Requirement 10, 11]
  useEffect(() => {
    if (formData.kode_barang.length >= 3) {
      const found = inventory.find(i => i.code.toLowerCase() === formData.kode_barang.toLowerCase());
      setLookupItem(found || null);
    } else {
      setLookupItem(null);
    }
  }, [formData.kode_barang, inventory]);

  // Effect: PO Validation [Requirement 8, 9]
  useEffect(() => {
    if (formData.kode_po.length >= 5) {
      const found = MOCK_POS.find(p => p.code.toLowerCase() === formData.kode_po.toLowerCase());
      setPoStatus(found ? 'VALID' : 'INVALID');
    } else {
      setPoStatus('IDLE');
    }
  }, [formData.kode_po]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setFormData({
      kode_transaksi: '',
      kode_po: '',
      tgl_terima: new Date().toISOString().split('T')[0],
      kode_barang: '',
      stok_masuk: ''
    });
    setLookupItem(null);
    setPoStatus('IDLE');
    setNotification(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation 1: PO Check
    if (poStatus === 'INVALID') {
      setNotification({ type: 'error', message: 'Kode PO tidak valid atau tidak ditemukan dalam database.' });
      return;
    }

    // Validation 2: Item Check
    if (!lookupItem) {
      setNotification({ type: 'error', message: 'Kode Barang tidak ditemukan.' });
      return;
    }

    // Validation 3: Quantity Check [Requirement 8, 12, 13]
    const qty = parseInt(formData.stok_masuk);
    if (isNaN(qty) || qty <= 0) {
      setNotification({ type: 'error', message: 'Jumlah stok masuk harus berupa angka positif.' });
      return;
    }

    // Process Transaction
    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      transCode: formData.kode_transaksi,
      poCode: formData.kode_po,
      date: formData.tgl_terima,
      itemCode: lookupItem.code,
      itemName: lookupItem.name,
      qty: qty,
      timestamp: Date.now()
    };

    // Update Database (Simulated) [Requirement 14]
    setInventory(prev => prev.map(item => {
      if (item.code === lookupItem.code) {
        return { ...item, stock: item.stock + qty };
      }
      return item;
    }));

    setTransactions(prev => [newTransaction, ...prev]);
    setNotification({ type: 'success', message: `Transaksi berhasil disimpan. Stok ${lookupItem.name} bertambah ${qty} ${lookupItem.unit}.` });
    
    // Optional: Reset form after success, keeping date
    setFormData(prev => ({ ...prev, kode_transaksi: '', kode_barang: '', stok_masuk: '' }));
  };

  return (
    <div className="min-h-screen bg-[#f4f7f6] p-4 md:p-8 font-sans text-slate-800 flex flex-col xl:flex-row gap-6">
      
      {/* LEFT PANEL: Transaction Form */}
      <div className="flex-1 max-w-3xl mx-auto xl:mx-0 w-full">
        <div className="bg-white p-6 md:p-8 rounded-lg shadow-lg border-t-4 border-blue-600">
          
          <div className="border-b-2 border-blue-600 pb-4 mb-6 flex justify-between items-center">
            <h2 className="text-2xl font-bold text-slate-800">Transaksi Barang Masuk</h2>
            <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded border border-blue-400">
              Penerimaan Stok
            </span>
          </div>

          {notification && (
            <div className={`mb-6 p-4 rounded-md flex items-start gap-3 ${notification.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
              {notification.type === 'success' ? <CheckCircle className="w-5 h-5 mt-0.5" /> : <AlertCircle className="w-5 h-5 mt-0.5" />}
              <div>
                <p className="font-bold">{notification.type === 'success' ? 'Berhasil' : 'Kesalahan'}</p>
                <p className="text-sm">{notification.message}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Kode Transaksi */}
            <div className="mb-5">
              <label htmlFor="kode_transaksi" className="block font-bold mb-2 text-slate-600">Kode Transaksi (PK):</label>
              <input 
                type="text" 
                id="kode_transaksi" 
                name="kode_transaksi" 
                value={formData.kode_transaksi}
                onChange={handleInputChange}
                className="w-full p-3 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="Cth: TM-20250625-001"
                required 
              />
            </div>

            {/* Kode PO */}
            <div className="mb-5 relative">
              <label htmlFor="kode_po" className="block font-bold mb-2 text-slate-600">Kode Purchase Order (FK):</label>
              <div className="relative">
                <input 
                  type="text" 
                  id="kode_po" 
                  name="kode_po" 
                  value={formData.kode_po}
                  onChange={handleInputChange}
                  className={`w-full p-3 border rounded-md outline-none transition-all pr-10 ${
                    poStatus === 'VALID' ? 'border-green-500 ring-1 ring-green-500' : 
                    poStatus === 'INVALID' ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                  placeholder="Cth: PO-20250601-045"
                  required 
                />
                {poStatus === 'VALID' && <CheckCircle className="absolute right-3 top-3.5 w-5 h-5 text-green-500" />}
                {poStatus === 'INVALID' && <XCircle className="absolute right-3 top-3.5 w-5 h-5 text-red-500" />}
              </div>
              <p className="text-xs mt-1 text-slate-400">
                {poStatus === 'VALID' ? 'Purchase Order Ditemukan.' : poStatus === 'INVALID' ? 'Purchase Order TIDAK DITEMUKAN.' : 'Masukkan Kode PO untuk validasi.'}
              </p>
            </div>

            {/* Tanggal Terima */}
            <div className="mb-5">
              <label htmlFor="tgl_terima" className="block font-bold mb-2 text-slate-600">Tanggal Terima:</label>
              <input 
                type="date" 
                id="tgl_terima" 
                name="tgl_terima" 
                value={formData.tgl_terima}
                onChange={handleInputChange}
                className="w-full p-3 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                required 
              />
            </div>

            {/* Kode Barang */}
            <div className="mb-5">
              <label htmlFor="kode_barang" className="block font-bold mb-2 text-slate-600">Kode Barang/SKU:</label>
              <div className="relative">
                 <input 
                  type="text" 
                  id="kode_barang" 
                  name="kode_barang" 
                  value={formData.kode_barang}
                  onChange={handleInputChange}
                  className="w-full p-3 pl-10 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Masukkan Kode Barang (cth: BRG-001)"
                  required 
                />
                <Search className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              </div>
            </div>

            {/* Real-time Info Box [Requirement 10, 11] */}
            <div className="bg-[#e9ecef] p-5 rounded-md mb-6 border border-slate-200">
              <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                <Database className="w-4 h-4" />
                Informasi Barang (Real-time Lookup)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-slate-500 block">Nama Barang</span>
                  <p className={`font-medium text-lg ${lookupItem ? 'text-blue-700' : 'text-slate-400 italic'}`}>
                    {lookupItem ? lookupItem.name : '[Menunggu input kode barang valid...]'}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-slate-500 block">Satuan</span>
                  <p className={`font-medium text-lg ${lookupItem ? 'text-blue-700' : 'text-slate-400 italic'}`}>
                    {lookupItem ? lookupItem.unit : '[-]'}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-slate-500 block">Stok Saat Ini (Sistem)</span>
                  <p className={`font-medium text-lg ${lookupItem ? 'text-slate-700' : 'text-slate-400 italic'}`}>
                    {lookupItem ? lookupItem.stock : '[-]'}
                  </p>
                </div>
              </div>
            </div>

            {/* Stok Masuk */}
            <div className="mb-8">
              <label htmlFor="stok_masuk" className="block font-bold mb-2 text-slate-600">Jumlah Stok yang Diterima:</label>
              <input 
                type="number" 
                id="stok_masuk" 
                name="stok_masuk" 
                min="1"
                value={formData.stok_masuk}
                onChange={handleInputChange}
                className="w-full p-3 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none font-mono text-lg"
                placeholder="0"
                required 
              />
              <p className="text-xs text-slate-400 mt-1">*Nilai harus positif (Sign Check)</p>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button 
                type="button" 
                onClick={handleReset}
                className="px-6 py-2.5 rounded-md bg-red-500 text-white font-bold hover:bg-red-600 transition-colors flex items-center gap-2"
              >
                <XCircle className="w-4 h-4" /> Batal
              </button>
              <button 
                type="submit" 
                className="px-6 py-2.5 rounded-md bg-green-600 text-white font-bold hover:bg-green-700 transition-colors shadow-md flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Simpan Transaksi
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* RIGHT PANEL: Simulated Database View */}
      <div className="w-full xl:w-96 flex flex-col gap-6">
        
        {/* Inventory Status */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
          <div className="bg-slate-800 text-white px-4 py-3 flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <Package className="w-5 h-5" /> Database Barang
            </h3>
            <span className="text-xs bg-slate-700 px-2 py-1 rounded">Live View</span>
          </div>
          <div className="divide-y divide-slate-100">
            {inventory.map((item) => (
              <div key={item.code} className={`p-3 flex justify-between items-center ${lookupItem?.code === item.code ? 'bg-blue-50' : ''}`}>
                <div>
                  <p className="font-medium text-slate-800 text-sm">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.code} • {item.unit}</p>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${item.stock < 10 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    Stok: {item.stock}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 bg-slate-50 text-xs text-slate-400 text-center">
            Database diperbarui secara otomatis setelah transaksi disimpan [Req 14]
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden flex-1 min-h-[300px]">
          <div className="bg-slate-800 text-white px-4 py-3">
             <h3 className="font-semibold flex items-center gap-2">
              <FileText className="w-5 h-5" /> Riwayat Transaksi
            </h3>
          </div>
          <div className="p-0 overflow-y-auto max-h-[400px]">
            {transactions.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <p>Belum ada transaksi sesi ini.</p>
              </div>
            ) : (
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                  <tr>
                    <th className="px-4 py-2">ID</th>
                    <th className="px-4 py-2">Barang</th>
                    <th className="px-4 py-2 text-right">Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((trx) => (
                    <tr key={trx.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2 font-mono text-xs">{trx.transCode}</td>
                      <td className="px-4 py-2">
                        <div className="font-medium truncate max-w-[120px]">{trx.itemName}</div>
                        <div className="text-xs text-slate-400">{trx.date}</div>
                      </td>
                      <td className="px-4 py-2 text-right font-bold text-green-600">+{trx.qty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Valid PO Codes Helper */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-sm text-blue-800">
          <p className="font-bold mb-2">Kode PO Valid (untuk testing):</p>
          <ul className="list-disc pl-4 space-y-1">
            {MOCK_POS.map(po => (
              <li key={po.code} className="font-mono">{po.code} ({po.status})</li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
};

export default App;