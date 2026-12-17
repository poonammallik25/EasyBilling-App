import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_DISHES, DEFAULT_PRICES, type Dish } from './data/dishes';
import {
  calculateTotal,
  countByDish,
  formatRupees,
  type BillLine,
  type PriceMap,
} from './lib/pricing';
import {
  loadBillNumber,
  loadPrices,
  saveBillNumber,
  savePrices,
} from './lib/storage';
import { DishCard } from './components/DishCard';
import {
  BowlIcon,
  CheckIcon,
  CloseIcon,
  LockIcon,
  PlusIcon,
  PrinterIcon,
  ReceiptIcon,
  TrashIcon,
} from './components/Icons';
import { PriceManager } from './components/PriceManager';
import { Receipt } from './components/Receipt';

const NOTICE_DURATION_MS = 2800;

export default function App() {
  const [prices, setPrices] = useState<PriceMap>(loadPrices);
  const [lines, setLines] = useState<BillLine[]>([]);
  const [billNumber, setBillNumber] = useState<number>(loadBillNumber);
  const [billDate, setBillDate] = useState<Date>(() => new Date());
  const [isPriceManagerOpen, setPriceManagerOpen] = useState(false);
  const [isPrinted, setIsPrinted] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const nextLineId = useRef(1);
  const noticeTimer = useRef<number | null>(null);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), NOTICE_DURATION_MS);
  }, []);

  useEffect(
    () => () => {
      if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  const openPriceManager = useCallback(() => {
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
    setNotice(null);
    setPriceManagerOpen(true);
  }, []);
  const closePriceManager = useCallback(() => setPriceManagerOpen(false), []);

  const total = useMemo(() => calculateTotal(lines), [lines]);
  const counts = useMemo(() => countByDish(lines), [lines]);

  const todayLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date()),
    [],
  );

  const handleAddDish = (dish: Dish) => {
    const price = prices[dish.id] ?? dish.price;

    if (lines.length === 0) setBillDate(new Date());

    const newLine: BillLine = {
      id: `line-${nextLineId.current++}`,
      dishId: dish.id,
      name: dish.name,
      price,
    };

    setLines((current) => [...current, newLine]);
    setIsPrinted(false);
    setAnnouncement(`${dish.name} added for ${formatRupees(price)}.`);
  };

  const handleRemoveLine = (lineId: string) => {
    const removed = lines.find((line) => line.id === lineId);
    setLines((current) => current.filter((line) => line.id !== lineId));
    setIsPrinted(false);
    setAnnouncement(removed ? `${removed.name} removed from the bill.` : 'Item removed.');
  };

  const handleClearBill = () => {
    setLines([]);
    setIsPrinted(false);
    setAnnouncement('Bill cleared.');
  };

  const handlePrint = () => {
    if (lines.length === 0) return;

    try {
      window.print();
      setIsPrinted(true);
      setAnnouncement(`Bill number ${billNumber} sent to print.`);
    } catch {
      showNotice('Could not open the print window.');
    }
  };

  const handleNewBill = () => {
    const nextBillNumber = billNumber + 1;
    setBillNumber(nextBillNumber);
    saveBillNumber(nextBillNumber);
    setLines([]);
    setIsPrinted(false);
    setBillDate(new Date());
    setAnnouncement(`New bill started. Bill number ${nextBillNumber}.`);
    showNotice(`New bill started: #${nextBillNumber}`);
  };

  const handleSavePrices = (nextPrices: PriceMap) => {
    setPrices(nextPrices);
    savePrices(nextPrices);
    setPriceManagerOpen(false);
    setAnnouncement('Prices saved.');
    showNotice('Prices saved. New taps use the new prices.');
  };

  return (
    <>
      <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <BowlIcon size={30} />
            </span>
            <div className="brand-text">
              <h1>
                EasyBilling <span className="brand-tag">App</span>
              </h1>
              <p>Tap a dish. Check the bill. Print.</p>
            </div>
          </div>

          <div className="topbar-actions">
            <span className="today-chip">{todayLabel}</span>
            <button type="button" className="owner-button" onClick={openPriceManager}>
              <LockIcon size={20} />
              <span>Owner Prices</span>
            </button>
          </div>
        </div>
      </header>

      <main className="pos-layout">
        <section className="menu-panel" aria-labelledby="menu-title">
          <div className="menu-head">
            <div>
              <p className="eyebrow">Today&rsquo;s menu</p>
              <h2 id="menu-title">Tap a dish picture</h2>
            </div>
            <p className="menu-hint">
              <span className="hint-tap" aria-hidden="true">
                <PlusIcon size={16} />
              </span>
              One tap = one plate. Tap again for one more.
            </p>
          </div>

          <div className="dish-grid">
            {DEFAULT_DISHES.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                price={prices[dish.id] ?? dish.price}
                count={counts[dish.id] ?? 0}
                onAdd={handleAddDish}
              />
            ))}
          </div>
        </section>

        <aside className="bill-panel" aria-labelledby="bill-title">
          <header className="bill-head">
            <div>
              <p className="bill-kicker">Current bill</p>
              <h2 id="bill-title">Bill No. {billNumber}</h2>
            </div>
            {lines.length > 0 && (
              <button type="button" className="clear-button" onClick={handleClearBill}>
                <TrashIcon size={17} />
                <span>Clear</span>
              </button>
            )}
          </header>

          {lines.length === 0 ? (
            <div className="bill-empty">
              <span className="empty-icon" aria-hidden="true">
                <ReceiptIcon size={42} />
              </span>
              <p className="empty-title">The bill is empty</p>
              <p className="empty-text">
                Tap a dish picture on the left. Each tap adds one plate here.
              </p>
            </div>
          ) : (
            <>
              <div className="bill-table">
                <div className="bill-columns" aria-hidden="true">
                  <span>#</span>
                  <span>Dish</span>
                  <span>Qty</span>
                  <span>Amount</span>
                  <span />
                </div>
                <ol className="bill-lines" aria-label="Items in this bill">
                  {lines.map((line, index) => (
                    <li key={line.id} className="bill-line">
                      <span className="line-index">{index + 1}</span>
                      <span className="line-name">{line.name}</span>
                      <span className="line-qty" aria-label="Quantity 1">
                        1
                      </span>
                      <span className="line-amount">{formatRupees(line.price)}</span>
                      <button
                        type="button"
                        className="line-remove"
                        aria-label={`Remove ${line.name}, item ${index + 1}`}
                        onClick={() => handleRemoveLine(line.id)}
                      >
                        <CloseIcon size={16} />
                      </button>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="bill-summary">
                <div className="summary-row">
                  <span>Total plates</span>
                  <strong>{lines.length}</strong>
                </div>
                <div className="grand-row">
                  <span>Grand Total</span>
                  <strong>{formatRupees(total)}</strong>
                </div>
              </div>
            </>
          )}

          <div className="bill-actions">
            {isPrinted && lines.length > 0 && (
              <div className="printed-banner" role="status">
                <span className="printed-check" aria-hidden="true">
                  <CheckIcon size={17} />
                </span>
                <span>Bill #{billNumber} printed.</span>
              </div>
            )}
            <button
              type="button"
              className="print-button"
              onClick={handlePrint}
              disabled={lines.length === 0}
            >
              <PrinterIcon size={34} />
              <span>PRINT BILL</span>
            </button>
            {isPrinted && lines.length > 0 && (
              <button type="button" className="new-bill-button" onClick={handleNewBill}>
                <PlusIcon size={22} />
                <span>NEW BILL</span>
              </button>
            )}
          </div>
        </aside>
      </main>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {isPriceManagerOpen && (
        <PriceManager
          dishes={DEFAULT_DISHES}
          prices={prices}
          defaultPrices={DEFAULT_PRICES}
          onSave={handleSavePrices}
          onClose={closePriceManager}
        />
      )}

      {notice && (
        <div className="toast" role="status">
          <CheckIcon size={18} />
          <span>{notice}</span>
        </div>
      )}
      </div>

      <Receipt billNumber={billNumber} lines={lines} date={billDate} />
    </>
  );
}
