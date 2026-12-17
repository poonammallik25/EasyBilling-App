import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { BILL_NUMBER_KEY, PRICES_KEY } from './lib/storage';

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function addButton(name: string): HTMLElement {
  return screen.getByRole('button', {
    name: new RegExp(`^Add ${escapeRegExp(name)},`),
  });
}

function billPanel(): HTMLElement {
  return screen.getByRole('complementary');
}

describe('EasyBilling App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows the menu and starts with an empty, unprintable bill', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /EasyBilling/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Tap a dish picture/i })).toBeInTheDocument();
    expect(addButton('Khichdi Bowl')).toHaveTextContent('₹80');
    expect(addButton('Samosa (2 pcs)')).toBeInTheDocument();

    const panel = billPanel();
    expect(within(panel).getByRole('heading', { name: /Bill No\. 1001/i })).toBeInTheDocument();
    expect(within(panel).getByText(/bill is empty/i)).toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: /PRINT BILL/i })).toBeDisabled();
  });

  it('adds a separate bill row for every tap and calculates the total', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(addButton('Khichdi Bowl'));
    await user.click(addButton('Khichdi Bowl'));
    await user.click(addButton('Samosa (2 pcs)'));

    const panel = billPanel();
    const billList = within(panel).getByRole('list', { name: /Items in this bill/i });
    const rows = within(billList).getAllByRole('listitem');

    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('1');
    expect(rows[0]).toHaveTextContent('Khichdi Bowl');
    expect(rows[0]).toHaveTextContent('₹80');
    expect(rows[1]).toHaveTextContent('2');
    expect(rows[1]).toHaveTextContent('Khichdi Bowl');
    expect(rows[2]).toHaveTextContent('Samosa (2 pcs)');
    expect(rows[2]).toHaveTextContent('₹25');

    const totalPlatesRow = within(panel).getByText('Total plates').closest('div');
    expect(totalPlatesRow).toHaveTextContent('3');
    expect(within(panel).getByText('₹185')).toBeInTheDocument();
    expect(addButton('Khichdi Bowl')).toHaveTextContent('×2');
    expect(addButton('Samosa (2 pcs)')).toHaveTextContent('×1');

    await user.click(
      within(billList).getByRole('button', { name: /Remove Khichdi Bowl, item 1/i }),
    );

    expect(within(billList).getAllByRole('listitem')).toHaveLength(2);
    expect(within(panel).getByText('₹105')).toBeInTheDocument();

    await user.click(within(panel).getByRole('button', { name: /^Clear$/i }));
    expect(within(panel).getByText(/bill is empty/i)).toBeInTheDocument();
  });

  it('lets the owner save a new price, remembers it, and uses it for new taps', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: /Owner Prices/i }));

    const dialog = screen.getByRole('dialog', { name: /Set dish prices/i });
    const khichdiPrice = within(dialog).getByLabelText(/Price for Khichdi Bowl in rupees/i);

    await user.clear(khichdiPrice);
    await user.type(khichdiPrice, '95');
    await user.click(within(dialog).getByRole('button', { name: /Save prices/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(PRICES_KEY) ?? '{}').khichdi).toBe(95);

    await user.click(addButton('Khichdi Bowl'));
    expect(addButton('Khichdi Bowl')).toHaveTextContent('₹95');

    const panel = billPanel();
    expect(within(panel).getAllByText('₹95')).toHaveLength(2);

    unmount();
    render(<App />);
    expect(addButton('Khichdi Bowl')).toHaveTextContent('₹95');
  });

  it('does not save a price when the owner types an invalid value', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Owner Prices/i }));
    const dialog = screen.getByRole('dialog', { name: /Set dish prices/i });
    const chaiPrice = within(dialog).getByLabelText(/Price for Masala Chai in rupees/i);

    await user.clear(chaiPrice);
    await user.type(chaiPrice, '20.5');
    await user.click(within(dialog).getByRole('button', { name: /Save prices/i }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(within(dialog).getByRole('alert')).toHaveTextContent(/whole number/i);
    expect(window.localStorage.getItem(PRICES_KEY)).toBeNull();

    await user.click(within(dialog).getByRole('button', { name: /Reset to defaults/i }));
    expect(chaiPrice).toHaveValue('20');
  });

  it('prints the whole bill from one button and starts a fresh bill with the next number', async () => {
    const user = userEvent.setup();
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    render(<App />);

    await user.click(addButton('Khichdi Bowl'));
    await user.click(addButton('Khichdi Bowl'));
    await user.click(addButton('Samosa (2 pcs)'));

    await user.click(within(billPanel()).getByRole('button', { name: /PRINT BILL/i }));

    expect(printSpy).toHaveBeenCalledTimes(1);

    const receipt = screen.getByTestId('receipt');
    // Print CSS hides the app shell, so the receipt must live outside it.
    expect(document.querySelector('.app-shell .receipt')).toBeNull();
    const receiptRows = receipt.querySelectorAll('tbody tr');
    expect(receiptRows).toHaveLength(3);
    expect(receipt).toHaveTextContent('Bill No. 1001');
    expect(receipt).toHaveTextContent('Khichdi Bowl');
    expect(receipt).toHaveTextContent('₹185');

    const panel = billPanel();
    expect(within(panel).getByText(/Bill #1001 printed/i)).toBeInTheDocument();

    await user.click(within(panel).getByRole('button', { name: /NEW BILL/i }));

    expect(within(panel).getByRole('heading', { name: /Bill No\. 1002/i })).toBeInTheDocument();
    expect(within(panel).getByText(/bill is empty/i)).toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: /PRINT BILL/i })).toBeDisabled();
    expect(window.localStorage.getItem(BILL_NUMBER_KEY)).toBe('1002');
  });
});
