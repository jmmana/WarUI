import { getCamel, transferTokenInventory } from './transfer-theme-tokens.js';


/** A Tailwind preset whose theme keys reference the CSS variables. */
export const warTransferTailwindPreset = {
  theme: {
    extend: {
      colors: Object.fromEntries(
        transferTokenInventory
          .filter((x) => x.category === 'color')
          .map((x) => [
            `war-transfer-${getCamel(x.name).replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
            `var(${x.name})`,
          ]),
      ),
      spacing: Object.fromEntries(
        transferTokenInventory
          .filter((x) => x.category === 'space')
          .map((x) => [
            x.name.replace('--war-transfer-', 'war-transfer-'),
            `var(${x.name})`,
          ]),
      ),
      borderRadius: { 'war-transfer': 'var(--war-transfer-radius)' },
    },
  },
} as const;
