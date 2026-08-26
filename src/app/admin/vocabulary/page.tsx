'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { storage } from '@/lib/storage';
import { VocabularyUnit, VocabularyItem } from '@/types';
import {
  BookOpen,
  Upload,
  Plus,
  FileText,
  CheckCircle2,
  AlertCircle,
  Download,
  Trash2,
  Layers,
} from 'lucide-react';

export default function AdminVocabularyPage() {
  const [units, setUnits] = useState<VocabularyUnit[]>([]);
  const [selectedUnitId, setSelectedUnitId] = useState<string>('');
  const [items, setItems] = useState<VocabularyItem[]>([]);

  // CSV Import Modal State
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [csvText, setCsvText] = useState<string>('');
  const [parsedPreview, setParsedPreview] = useState<Array<{ word: string; meaning: string; partOfSpeech?: string; example?: string }>>([]);
  const [importUnitId, setImportUnitId] = useState<string>('');
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  // New Unit Form State
  const [showNewUnitModal, setShowNewUnitModal] = useState<boolean>(false);
  const [newUnitNumber, setNewUnitNumber] = useState<number>(6);
  const [newUnitTitle, setNewUnitTitle] = useState<string>('');

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    loadUnits();
    setMounted(true);
  }, []);

  const loadUnits = () => {
    const list = storage.getVocabUnits();
    setUnits(list);
    if (list.length > 0) {
      const activeId = selectedUnitId || list[0].id;
      setSelectedUnitId(activeId);
      setImportUnitId(activeId);
      setItems(storage.getVocabItems(activeId));
    }
  };

  const handleSelectUnit = (id: string) => {
    setSelectedUnitId(id);
    setImportUnitId(id);
    setItems(storage.getVocabItems(id));
  };

  // Parse CSV text whenever changed
  const handleCsvChange = (text: string) => {
    setCsvText(text);
    const lines = text.trim().split('\n');
    const parsed: Array<{ word: string; meaning: string; partOfSpeech?: string; example?: string }> = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || (i === 0 && line.toLowerCase().includes('word,meaning'))) continue; // skip header

      const parts = line.split(',').map((p) => p.trim());
      if (parts.length >= 2) {
        parsed.push({
          word: parts[0],
          meaning: parts[1],
          partOfSpeech: parts[2] || 'noun',
          example: parts[3] || `${parts[0]} is a Destination B1 key word.`,
        });
      }
    }
    setParsedPreview(parsed);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      handleCsvChange(content);
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (parsedPreview.length === 0 || !importUnitId) {
      alert('Vui lòng chọn Unit và nhập dữ liệu CSV hợp lệ!');
      return;
    }

    const count = storage.importVocabItems(importUnitId, parsedPreview);
    setImportSuccess(`Đã import thành công ${count} từ vựng vào Unit!`);
    loadUnits();
    setTimeout(() => {
      setShowImportModal(false);
      setImportSuccess(null);
      setCsvText('');
      setParsedPreview([]);
    }, 1200);
  };

  const handleCreateUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnitTitle) return;

    const created = storage.addVocabUnit(newUnitNumber, newUnitTitle);
    loadUnits();
    setSelectedUnitId(created.id);
    setShowNewUnitModal(false);
    setNewUnitTitle('');
    setNewUnitNumber((prev) => prev + 1);
  };

  if (!mounted) return <div className="p-8 text-center text-slate-500">Đang tải...</div>;

  return (
    <div className="space-y-6 pb-16">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Quản lý Từ vựng & Bulk Import CSV</h1>
          <p className="text-xs text-slate-500 mt-0.5">Nhập từ vựng nhanh từ sách Destination B1 mà không cần gõ thủ công từng câu.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNewUnitModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Unit Mới</span>
          </button>
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition"
          >
            <Upload className="w-4 h-4" />
            <span>Tải lên file CSV</span>
          </button>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Left: Unit Selector Column */}
        <div className="md:col-span-1 space-y-2">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2">Danh sách Unit</h3>
          {units.map((u) => (
            <button
              key={u.id}
              onClick={() => handleSelectUnit(u.id)}
              className={`w-full text-left p-3.5 rounded-2xl border transition ${
                selectedUnitId === u.id
                  ? 'bg-indigo-50/70 border-indigo-600 text-indigo-950 font-bold shadow-xs'
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <span className="text-[11px] font-extrabold text-indigo-600 block">Unit {u.unitNumber}</span>
              <span className="text-sm line-clamp-1">{u.title}</span>
            </button>
          ))}
        </div>

        {/* Right: Vocabulary Items Table */}
        <div className="md:col-span-3 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Từ vựng trong Unit ({items.length} từ)</h2>
              <p className="text-xs text-slate-500">Hệ thống sẽ tự động sinh 3 đáp án nhiễu từ danh sách này khi học sinh làm bài test.</p>
            </div>
            <a
              href="/sample_vocab_unit5.csv"
              download
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải file CSV mẫu</span>
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-semibold">
                  <th className="pb-3 w-1/4">Từ / Cụm từ</th>
                  <th className="pb-3 w-1/6">Từ loại</th>
                  <th className="pb-3 w-1/4">Nghĩa tiếng Việt</th>
                  <th className="pb-3 w-1/3">Ví dụ Destination B1</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 font-bold text-slate-900">{item.word}</td>
                    <td className="py-3 text-slate-500">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-medium">
                        {item.partOfSpeech}
                      </span>
                    </td>
                    <td className="py-3 font-medium text-slate-800">{item.meaning}</td>
                    <td className="py-3 text-slate-500 italic text-xs">"{item.example}"</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL 1: CSV BULK IMPORT */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-slate-900">Import Từ vựng bằng file CSV</h3>
              </div>
              <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            {/* Select Unit Target */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Chọn Unit cần import vào:</label>
              <select
                value={importUnitId}
                onChange={(e) => setImportUnitId(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>Unit {u.unitNumber}: {u.title}</option>
                ))}
              </select>
            </div>

            {/* Upload Box */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Tải file .csv từ máy tính:</label>
              <input
                type="file"
                accept=".csv,.txt"
                onChange={handleFileUpload}
                className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>

            {/* Or Paste text */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Hoặc dán nội dung CSV (word,meaning,part_of_speech,example):</label>
              <textarea
                value={csvText}
                onChange={(e) => handleCsvChange(e.target.value)}
                placeholder="destination,điểm đến,noun,London was our final destination.&#10;journey,chuyến đi,noun,Did you have a good journey?"
                className="w-full h-32 p-3 rounded-xl border border-slate-200 text-xs font-mono bg-slate-50 focus:bg-white"
              />
            </div>

            {/* Preview Box */}
            {parsedPreview.length > 0 && (
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs space-y-1">
                <span className="font-bold text-emerald-900 block">
                  ✓ Đã nhận diện {parsedPreview.length} từ vựng hợp lệ:
                </span>
                <p className="text-emerald-700 truncate">
                  {parsedPreview.slice(0, 4).map((p) => p.word).join(', ')}...
                </p>
              </div>
            )}

            {importSuccess && (
              <div className="p-3 bg-emerald-100 text-emerald-900 text-xs font-bold rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{importSuccess}</span>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowImportModal(false)}
                className="w-full py-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmImport}
                disabled={parsedPreview.length === 0}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-bold shadow-xs transition"
              >
                Xác nhận Import ({parsedPreview.length} từ)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD UNIT */}
      {showNewUnitModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreateUnit} className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Thêm Unit Mới</h3>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Số Unit:</label>
              <input
                type="number"
                value={newUnitNumber}
                onChange={(e) => setNewUnitNumber(parseInt(e.target.value) || 1)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Tên chủ đề Unit:</label>
              <input
                type="text"
                value={newUnitTitle}
                onChange={(e) => setNewUnitTitle(e.target.value)}
                placeholder="Ví dụ: Friends & Relations"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-sm"
                required
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewUnitModal(false)}
                className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
              >
                Tạo Unit
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
