import { calculateTotal, formatRupees, type BillLine } from '../lib/pricing';

type ReceiptProps = {
  billNumber: number;
  lines: readonly BillLine[];
  date: Date;
};

function formatBillDate(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Paper layout. Hidden on screen and shown only when the browser prints.
 */
export function Receipt({ billNumber, lines, date }: ReceiptProps) {
  const total = calculateTotal(lines);

  return (
    <section className="receipt" data-testid="receipt" aria-hidden="true">
      <header className="receipt-head">
        <p className="receipt-brand">EasyBilling</p>
        <p className="receipt-title">Customer Bill</p>
      </header>

      <div className="receipt-meta">
        <span>Bill No. {billNumber}</span>
        <span>{formatBillDate(date)}</span>
      </div>

      <table className="receipt-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Dish</th>
            <th>Qty</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => (
            <tr key={line.id}>
              <td>{index + 1}</td>
              <td>{line.name}</td>
              <td>1</td>
              <td>{formatRupees(line.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="receipt-summary">
        <div>
          <span>Total plates</span>
          <strong>{lines.length}</strong>
        </div>
        <div className="receipt-grand">
          <span>Grand Total</span>
          <strong>{formatRupees(total)}</strong>
        </div>
      </div>

      <p className="receipt-thanks">Thank you! Please visit again.</p>
    </section>
  );
}
