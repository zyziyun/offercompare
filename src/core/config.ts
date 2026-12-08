// All monetization and analytics settings live here. Placeholders only.
// Nothing renders until `enabled` is true and the value no longer contains "XXXX".

export const SITE = {
  name: '回国还是留美',
  nameEn: 'China vs US Offer',
  url: 'https://huiguo-or-liumei.vercel.app',
  author: 'Wendy',
  // Date of the last full check of every rate and base against its official source.
  dataChecked: '2026-12-08',
  repo: 'https://github.com/zyziyun/offercompare',
};

// The paid step: a 1:1 offer review with the owner. Replace with the real booking page.
export const COACHING = {
  enabled: true,
  url: 'https://example.com/book-offer-review-XXXX',
};

export const ANALYTICS = {
  // Plausible-style script. Leave domain empty to load nothing.
  plausibleDomain: '',
  // Custom events: "Compare" (props: metro, city, winner), "Copy Link", "Coaching Click", "Scenario Open".
  scriptSrc: 'https://plausible.io/js/script.tagged-events.js',
};

// Optional tip link, shown on the About page only when enabled with a real PayPal.me handle.
export const PAYPAL = {
  enabled: false,
  url: 'https://www.paypal.com/paypalme/XXXX',
};

export const ADS = {
  enabled: false,
  client: 'ca-pub-XXXXXXXXXXXXXXXX',
  slot: 'XXXXXXXXXX',
};

export const isPlaceholder = (v: string) => !v || v.includes('XXXX');
