// Default exchange rate, refreshed weekly from Federal Reserve H.10 by scripts/update-fx.mjs.
// Users can change it in the form. The label text lives in the locale files as fxLabel.
import fx from './fx.json';

export const FX: { rate: number; noon: number; date: string; source: string } = fx;
