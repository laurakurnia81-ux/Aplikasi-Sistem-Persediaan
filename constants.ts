import { Item, PurchaseOrder } from './types';

// Mock Database: Barang (Items)
export const INITIAL_ITEMS: Item[] = [
  { code: 'BRG-001', name: 'Laptop Gaming ASUS ROG', unit: 'Unit', stock: 10 },
  { code: 'BRG-002', name: 'Mouse Wireless Logitech', unit: 'Pcs', stock: 50 },
  { code: 'BRG-003', name: 'Monitor LG 24 Inch', unit: 'Unit', stock: 15 },
  { code: 'BRG-004', name: 'Kabel HDMI 2m', unit: 'Pcs', stock: 100 },
  { code: 'BRG-005', name: 'Printer Epson L3210', unit: 'Unit', stock: 5 },
];

// Mock Database: Purchase Orders (PO)
export const MOCK_POS: PurchaseOrder[] = [
  { code: 'PO-20250601-045', status: 'OPEN', vendor: 'PT. Teknologi Jaya' },
  { code: 'PO-20250601-046', status: 'CLOSED', vendor: 'CV. Maju Mundur' },
  { code: 'PO-TEST-001', status: 'OPEN', vendor: 'Global Electronics' },
];

export const REPORT_INSTRUCTIONS = `
SUSUN LAPORAN AUDIT INTERNAL & ANALISIS SUPPLY CHAIN

Instruksi:
Buatlah laporan profesional berdasarkan dokumen yang diberikan. Fokus pada fakta yang ditemukan dalam teks sumber.

Struktur Laporan yang Diharapkan:
1. Ringkasan Eksekutif (Executive Summary)
2. Analisis Temuan (Findings Analysis)
   - Rangkuman poin-poin penting dari dokumen
   - Identifikasi anomali atau ketidaksesuaian (jika ada)
3. Evaluasi Risiko & Pengendalian Internal (COSO Framework)
   - Identifikasi risiko operasional/finansial yang tersirat dalam dokumen
   - Evaluasi efektivitas kontrol yang disebutkan
4. Rekomendasi Perbaikan
   - Langkah konkret jangka pendek & panjang

Format Output: Markdown.
Bahasa: Indonesia (Formal, Korporat).
`;