import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// Only ship the shopping catalogue. Keep the complete paste in the repository.
const sourceText = readFileSync(new URL('./src/foodReference.txt', import.meta.url), 'utf8');
const productSections = [
  { title: 'Chocolates', start: 'REAL CHOCOLATES', end: 'INGREDIENTS FOR DIY' },
  { title: 'DIY chocolate ingredients and supplies', start: 'INGREDIENTS FOR DIY', end: 'Daily diet cost breakdown' },
  { title: 'Chips', start: 'Healthy Master Ragi Chips', end: 'ALMOST CHIPS' },
  { title: 'Almost chips', start: 'ALMOST CHIPS', end: 'PUFFS' },
  { title: 'Puffs and rice cakes', start: 'PUFFS', end: 'NUTRITIOUS SNACKS' },
  { title: 'Nutritious snacks', start: 'NUTRITIOUS SNACKS', end: 'BONUS OPTIONS' },
  { title: 'Bonus options', start: 'BONUS OPTIONS', end: 'OUTSTANDING OPTIONS' },
  { title: 'Outstanding options', start: 'OUTSTANDING OPTIONS', end: '3 Meal Diet Plan' },
] as const;

const sourceLines = sourceText.split(/\r?\n/);
const productGroups = productSections.map(({ title, start, end }) => {
  const first = sourceLines.findIndex((line) => line.startsWith(start));
  const last = sourceLines.findIndex((line, index) => index > first && line.startsWith(end));

  const products = sourceLines.slice(first, last).flatMap((line) => {
    const match = /^(.*?) - (https:\/\/\S+)(?:\s+(.+))?$/.exec(line.trim());
    if (!match) return [];
    const [, name, url, note] = match;
    return [{ name, url, note }];
  });
  return { title, products };
});

export default defineConfig({
  define: { __PRODUCT_GROUPS__: JSON.stringify(productGroups) },
});
