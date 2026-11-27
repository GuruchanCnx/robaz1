export const currencies = {
  THB: { code: 'THB', symbol: '฿', name: 'Thai Baht', rate: 1, locale: 'th-TH' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', rate: 0.027, locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.025, locale: 'fr-FR' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', rate: 0.021, locale: 'en-GB' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rate: 4.05, locale: 'ja-JP' },
  CNY: { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', rate: 0.19, locale: 'zh-CN' },
  SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', rate: 0.036, locale: 'en-SG' },
  AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', rate: 0.042, locale: 'en-AU' },
  CHF: { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc', rate: 0.024, locale: 'de-CH' },
  AED: { code: 'AED', symbol: 'AED', name: 'UAE Dirham', rate: 0.099, locale: 'ar-AE' },
} as const;

export type CurrencyCode = keyof typeof currencies;

export function convertPrice(thbPrice: number, targetCurrency: CurrencyCode): number {
  const rate = currencies[targetCurrency].rate;
  return thbPrice * rate;
}

export function formatPrice(thbPrice: number, currencyCode: CurrencyCode): string {
  const curr = currencies[currencyCode];
  const converted = convertPrice(thbPrice, currencyCode);
  try {
    return new Intl.NumberFormat(curr.locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
    }).format(converted);
  } catch {
    return `${curr.symbol}${converted.toFixed(2)}`;
  }
}
