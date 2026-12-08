import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F12',
  'Custom pattern registry',
  'A pattern registered by name renders like a built-in one.',
  {
    attributes: [['label', 'Amount']],
    setup: ({ g }) => {
      (
        g.constructor as unknown as {
          registerPattern(name: string, definition: unknown): void;
        }
      ).registerPattern('weight', {
        parts: [{ name: 'value', inputmode: 'decimal' }],
        suffix: 'kg',
        normalize: (v: string) => v.replace(/[^\d.]/g, ''),
      });
      g.pattern = 'weight';
    },
    code: "(g.constructor as unknown as { registerPattern(name: string, definition: unknown): void }).registerPattern('weight', { parts: [{ name: 'value', inputmode: 'decimal' }], suffix: 'kg', normalize: (v: string) => v.replace(/[^\\d.]/g, '') });\ng.pattern = 'weight';",
  },
);
