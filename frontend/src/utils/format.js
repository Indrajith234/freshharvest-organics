import { CURRENCY } from './constants';

const currencyFormatter = new Intl.NumberFormat(CURRENCY.locale, {
  style: 'currency',
  currency: CURRENCY.code,
});

export function formatCurrency(value = 0) {
  const numericValue = Number(value);
  return currencyFormatter.format(Number.isNaN(numericValue) ? 0 : numericValue);
}

export function formatPricePerUnit(price, unit) {
  const formattedPrice = formatCurrency(price);
  if (!unit) {
    return formattedPrice;
  }
  return `${formattedPrice} / ${unit}`;
}

