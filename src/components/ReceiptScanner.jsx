import { useState, useRef } from 'react';
import Tesseract from 'tesseract.js';

function parseReceipt(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  // Extract total amount - look for TOTAL, GRAND TOTAL, AMOUNT DUE, etc.
  let amount = null;
  const totalPatterns = [
    /(?:grand\s*total|total\s*amount|amount\s*due|total\s*\(myr\)|total\s*myr|nett\s*total|net\s*total|total)\s*[:.]?\s*(?:rm|myr)?\s*(\d[\d,]*\.?\d*)/i,
    /(?:rm|myr)\s*(\d[\d,]*\.\d{2})\s*$/im,
    /(\d[\d,]*\.\d{2})\s*$/im,
  ];

  // Search from bottom up for total (usually at the end of receipt)
  for (const pattern of totalPatterns) {
    for (let i = lines.length - 1; i >= 0; i--) {
      const match = lines[i].match(pattern);
      if (match) {
        amount = match[1].replace(/,/g, '');
        break;
      }
    }
    if (amount) break;
  }

  // Extract date
  let date = null;
  const datePatterns = [
    /(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/,     // DD/MM/YYYY or MM/DD/YYYY
    /(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/,     // YYYY/MM/DD
    /(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+(\d{4})/i,
  ];

  for (const line of lines) {
    for (const pattern of datePatterns) {
      const match = line.match(pattern);
      if (match) {
        try {
          if (pattern === datePatterns[2]) {
            // "12 Mar 2026" format
            const monthNames = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
            const m = monthNames[match[2].toLowerCase().slice(0, 3)];
            date = `${match[3]}-${m}-${match[1].padStart(2, '0')}`;
          } else if (match[1].length === 4) {
            // YYYY-MM-DD
            date = `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`;
          } else {
            // DD/MM/YYYY - assume DD/MM/YYYY (Malaysian format)
            date = `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
          }
        } catch (e) {
          // ignore parse errors
        }
        break;
      }
    }
    if (date) break;
  }

  // Extract merchant name (usually first 1-3 lines)
  let merchant = '';
  for (let i = 0; i < Math.min(3, lines.length); i++) {
    const line = lines[i];
    // Skip lines that look like addresses, phone numbers, dates, or receipt numbers
    if (/^\d{2,}[\/\-]/.test(line)) continue;
    if (/tel|phone|fax|no\.|receipt|invoice|tax/i.test(line)) continue;
    if (/^\d+$/.test(line)) continue;
    if (line.length < 3) continue;
    merchant = line;
    break;
  }

  return { amount, date, merchant };
}

export default function ReceiptScanner({ onResult, onClose }) {
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState(null);
  const [ocrText, setOcrText] = useState('');
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setOcrText('');
    setParsed(null);

    // Show preview
    const url = URL.createObjectURL(file);
    setPreview(url);
    setScanning(true);
    setProgress(0);

    try {
      const result = await Tesseract.recognize(file, 'eng', {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      const text = result.data.text;
      setOcrText(text);
      const data = parseReceipt(text);
      setParsed(data);
      setScanning(false);
    } catch (err) {
      setError('Failed to read receipt. Try a clearer photo.');
      setScanning(false);
    }
  };

  const handleCapture = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleUse = () => {
    if (parsed) {
      onResult({
        name: parsed.merchant || '',
        amount: parsed.amount || '',
        date: parsed.date || new Date().toISOString().split('T')[0],
      });
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content" style={{ maxHeight: '85vh', overflowY: 'auto' }}>
        <div className="modal-header">
          <span className="modal-title">Scan Receipt</span>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        {!preview && (
          <div className="receipt-capture-area">
            <div className="receipt-capture-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ width: 48, height: 48 }}>
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>
            <p className="receipt-capture-text">Take a photo or upload a receipt</p>
            <div className="receipt-btn-row">
              <button className="receipt-btn camera" onClick={() => fileRef.current?.click()}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18 }}>
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                Camera
              </button>
              <label className="receipt-btn upload">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18 }}>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                Upload
                <input type="file" accept="image/*" onChange={handleCapture} style={{ display: 'none' }} />
              </label>
            </div>
            {/* Hidden camera input */}
            <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handleCapture} style={{ display: 'none' }} />
          </div>
        )}

        {preview && (
          <div className="receipt-preview">
            <img src={preview} alt="Receipt" className="receipt-image" />

            {scanning && (
              <div className="receipt-scanning">
                <div className="receipt-progress-bar">
                  <div className="receipt-progress-fill" style={{ width: `${progress}%` }}></div>
                </div>
                <p className="receipt-scanning-text">Reading receipt... {progress}%</p>
              </div>
            )}

            {error && <p className="receipt-error">{error}</p>}

            {parsed && !scanning && (
              <div className="receipt-results">
                <div className="receipt-result-title">Detected Info</div>
                <div className="receipt-result-row">
                  <span className="receipt-result-label">Merchant</span>
                  <input
                    className="form-input"
                    value={parsed.merchant}
                    onChange={(e) => setParsed(p => ({ ...p, merchant: e.target.value }))}
                    placeholder="Store name"
                  />
                </div>
                <div className="receipt-result-row">
                  <span className="receipt-result-label">Amount (RM)</span>
                  <input
                    className="form-input"
                    type="number"
                    step="0.01"
                    value={parsed.amount || ''}
                    onChange={(e) => setParsed(p => ({ ...p, amount: e.target.value }))}
                    placeholder="0.00"
                  />
                </div>
                <div className="receipt-result-row">
                  <span className="receipt-result-label">Date</span>
                  <input
                    className="form-input"
                    type="date"
                    value={parsed.date || ''}
                    onChange={(e) => setParsed(p => ({ ...p, date: e.target.value }))}
                  />
                </div>

                {ocrText && (
                  <details className="receipt-raw-text">
                    <summary>View raw text</summary>
                    <pre>{ocrText}</pre>
                  </details>
                )}

                <div className="receipt-action-row">
                  <button className="receipt-btn-secondary" onClick={() => { setPreview(null); setParsed(null); setOcrText(''); }}>
                    Retake
                  </button>
                  <button className="receipt-btn-primary" onClick={handleUse}>
                    Add Transaction
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
