import type { OrderLine } from './types';

const money = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  currencyDisplay: 'code',
});

export const formatMoney = (value: number) => money.format(value);
export const formatOrderDate = (value?: string | null) =>
  value ? value.split('-').reverse().join('.') : '—';

export function validPrice(value: number) {
  const cents = Math.round(value * 100);
  return value >= 0 && Number.isSafeInteger(cents) && cents / 100 === value;
}

function lineCents({ quantity, unitPrice }: OrderLine) {
  return quantity * Math.round(unitPrice * 100);
}

export function lineTotal(line: OrderLine) {
  return lineCents(line) / 100;
}

export function orderCosts(services: OrderLine[], parts: OrderLine[]) {
  const sum = (lines: OrderLine[]) =>
    lines.reduce((total, line) => total + lineCents(line), 0);
  const labor = sum(services);
  const materials = sum(parts);
  return {
    labor: labor / 100,
    parts: materials / 100,
    total: (labor + materials) / 100,
  };
}
