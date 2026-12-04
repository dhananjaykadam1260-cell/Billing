import { useMemo, useRef, useState } from 'react';
import Bill from './Bill.jsx';
import { computeTotals, nextInvNo, todayISO } from './utils.js';

const KEY = 'purchase-bills-v1';

function loadBills() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

function emptyBill(bills) {
  return {
    seller: { name: '', address: '', gstin: '', state: '', contact: '' },
    invNo: nextInvNo(bills),
    date: todayISO(),
    supInvNo: '',
    otherRef: '',
    supplier: { name: '', state: '', mobile: '', rst: '', account: '', bank: '' },
    items: [{ desc: '', unit: 'QT', qty: '', rate: '' }],
    other: { label: 'OTHER CHARGES', amount: '', type: 'less' },
    paid: false,
  };
}

function Field({ label, value, onChange, type = 'text', area = false }) {
  return (
    <label className="fld">
      {label}
      {area ? (
        <textarea rows={2} value={value} onChange={e => onChange(e.target.value)} />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} />
      )}
    </label>
  );
}

export default function App() {
  const [bills, setBills] = useState(loadBills);
  const [bill, setBill] = useState(() => emptyBill(loadBills()));
  const [selected, setSelected] = useState('');
  const [downloading, setDownloading] = useState(false);
  const billRef = useRef(null);
  const totals = useMemo(() => computeTotals(bill), [bill]);

  // Creates a PDF file of the bill and downloads it (no print dialog).
  const downloadPdf = async () => {
    if (!billRef.current) return;
    setDownloading(true);
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const safeNo = String(bill.invNo || 'draft').replace(/[^\w.-]+/g, '_');
      await html2pdf()
        .set({
          margin: 8,
          filename: `bill-${safeNo}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        })
        .from(billRef.current)
        .save();
    } catch (err) {
      alert('Could not create the PDF. Try Print / PDF instead.');
    } finally {
      setDownloading(false);
    }
  };

  const setTop = (key, value) => setBill(b => ({ ...b, [key]: value }));
  const setGroup = (group, key, value) =>
    setBill(b => ({ ...b, [group]: { ...b[group], [key]: value } }));
  const setItem = (i, key, value) =>
    setBill(b => ({ ...b, items: b.items.map((it, n) => (n === i ? { ...it, [key]: value } : it)) }));
  const addItem = () =>
    setBill(b => ({ ...b, items: [...b.items, { desc: '', unit: 'QT', qty: '', rate: '' }] }));
  const removeItem = i =>
    setBill(b => ({ ...b, items: b.items.filter((_, n) => n !== i) }));

  const persist = list => {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
      setBills(list);
    } catch {
      alert('Could not save in this browser.');
    }
  };

  const newBill = () => setBill(emptyBill(bills));

  const saveBill = () => {
    if (!bill.invNo.trim()) return alert('Enter an Invoice No. first.');
    const list = [...bills];
    const idx = list.findIndex(b => b.invNo === bill.invNo);
    if (idx >= 0) list[idx] = bill;
    else list.push(bill);
    persist(list);
    setSelected(String(idx >= 0 ? idx : list.length - 1));
    alert('Bill saved.');
  };

  const loadBill = () => {
    const b = bills[selected];
    if (b) setBill(JSON.parse(JSON.stringify(b)));
  };

  const deleteBill = () => {
    if (!bills[selected] || !confirm('Delete this saved bill?')) return;
    persist(bills.filter((_, i) => i !== Number(selected)));
    setSelected('');
  };

  return (
    <>
      <header className="topbar no-print">
        <h1>Purchase Bill Maker</h1>
        <div className="actions">
          <button className="btn primary" onClick={newBill}>+ New bill</button>
          <button className="btn" onClick={saveBill}>Save</button>
          <select value={selected} onChange={e => setSelected(e.target.value)}>
            <option value="">{bills.length ? 'Saved bills…' : '(no saved bills)'}</option>
            {bills.map((b, i) => (
              <option key={i} value={i}>
                {`${b.invNo} · ${b.supplier.name || 'Supplier'} · ${b.date}`}
              </option>
            ))}
          </select>
          <button className="btn" onClick={loadBill} disabled={selected === ''}>Load</button>
          <button className="btn danger" onClick={deleteBill} disabled={selected === ''}>Delete</button>
          <button className="btn primary" onClick={downloadPdf} disabled={downloading}>
            {downloading ? 'Preparing…' : 'Download PDF'}
          </button>
          <button className="btn" onClick={() => window.print()}>Print</button>
        </div>
      </header>

      <div className="layout">
        <aside className="form no-print">
          <h2>Your business</h2>
          <Field label="Business name" value={bill.seller.name} onChange={v => setGroup('seller', 'name', v)} />
          <Field label="Address" area value={bill.seller.address} onChange={v => setGroup('seller', 'address', v)} />
          <div className="grid2">
            <Field label="GSTIN / UIN" value={bill.seller.gstin} onChange={v => setGroup('seller', 'gstin', v)} />
            <Field label="State name" value={bill.seller.state} onChange={v => setGroup('seller', 'state', v)} />
          </div>
          <Field label="Contact" value={bill.seller.contact} onChange={v => setGroup('seller', 'contact', v)} />

          <h2>Bill details</h2>
          <div className="grid2">
            <Field label="Invoice No." value={bill.invNo} onChange={v => setTop('invNo', v)} />
            <Field label="Dated" type="date" value={bill.date} onChange={v => setTop('date', v)} />
          </div>
          <div className="grid2">
            <Field label="Supplier invoice no. & date" value={bill.supInvNo} onChange={v => setTop('supInvNo', v)} />
            <Field label="Other references" value={bill.otherRef} onChange={v => setTop('otherRef', v)} />
          </div>

          <h2>Supplier (Bill from)</h2>
          <Field label="Supplier name" value={bill.supplier.name} onChange={v => setGroup('supplier', 'name', v)} />
          <div className="grid2">
            <Field label="State name" value={bill.supplier.state} onChange={v => setGroup('supplier', 'state', v)} />
            <Field label="Mobile No" value={bill.supplier.mobile} onChange={v => setGroup('supplier', 'mobile', v)} />
            <Field label="RST No" value={bill.supplier.rst} onChange={v => setGroup('supplier', 'rst', v)} />
            <Field label="Account No" value={bill.supplier.account} onChange={v => setGroup('supplier', 'account', v)} />
          </div>
          <Field label="Bank name" value={bill.supplier.bank} onChange={v => setGroup('supplier', 'bank', v)} />

          <h2>Goods</h2>
          <div className="itemrow itemhead">
            <span>Description</span><span>Unit</span><span>Qty</span><span>Rate</span><span />
          </div>
          {bill.items.map((it, i) => (
            <div className="itemrow" key={i}>
              <input value={it.desc} placeholder="Item" onChange={e => setItem(i, 'desc', e.target.value)} />
              <input value={it.unit} onChange={e => setItem(i, 'unit', e.target.value)} />
              <input type="number" step="any" value={it.qty} onChange={e => setItem(i, 'qty', e.target.value)} />
              <input type="number" step="any" value={it.rate} onChange={e => setItem(i, 'rate', e.target.value)} />
              <button className="btn danger small" onClick={() => removeItem(i)} disabled={bill.items.length === 1}>×</button>
            </div>
          ))}
          <button className="btn primary" onClick={addItem}>+ Add item</button>

          <h2>Other charges</h2>
          <div className="grid2">
            <Field label="Label" value={bill.other.label} onChange={v => setGroup('other', 'label', v)} />
            <Field label="Amount" type="number" value={bill.other.amount} onChange={v => setGroup('other', 'amount', v)} />
          </div>
          <label className="fld">
            Type
            <select value={bill.other.type} onChange={e => setGroup('other', 'type', e.target.value)}>
              <option value="less">Less (deduct)</option>
              <option value="add">Add</option>
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={bill.paid} onChange={e => setTop('paid', e.target.checked)} />
            Mark as PAID
          </label>
        </aside>

        <main>
          <div ref={billRef}>
            <Bill bill={bill} t={totals} />
          </div>
        </main>
      </div>
    </>
  );
}
