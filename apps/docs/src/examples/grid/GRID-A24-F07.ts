import { parseNumber } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const result = parseNumber('1 234,5', 'fr-FR', { type: 'currency', currency: 'EUR', strict: true });
if (result.ok) store(result.value);`;

export default {
  featureId: 'GRID-A24-F07',
  title: 'Locale-aware number parsing',
  description:
    'An editable price cell reads input by the active locale and rejects ambiguous text.',
  expectedBehavior:
    'Valid input is stored as a number and redisplayed formatted. Invalid input keeps the editor open with an error.',
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'fr-FR',
      options: [
        { value: 'fr-FR', label: 'fr-FR' },
        { value: 'de-DE', label: 'de-DE' },
        { value: 'en-US', label: 'en-US' },
        { value: 'ar-EG', label: 'ar-EG' },
        { value: 'hi-IN', label: 'hi-IN' },
      ],
    },
    {
      name: 'strict',
      label: 'Strict parsing',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'parseNumber',
      description: 'Parses locale input into a number.',
    },
    {
      kind: 'Option',
      name: 'strictParsing',
      description: 'Rejects mixed separators.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const locale = String(values.locale);
    const strict = values.strict === true;
    const label = doc.createElement('label');
    label.textContent = 'Price ';
    const input = doc.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    label.append(input);
    const error = doc.createElement('p');
    error.id = `price-error-${Math.random().toString(36).slice(2)}`;
    error.hidden = true;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Stored value');
    status.textContent = 'Stored value: none';
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Parsed values');
    const format = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'EUR',
    });
    const commit = (text: string) => {
      const result = parseNumber(text, locale, {
        type: 'currency',
        currency: 'EUR',
        strict,
      });
      const item = doc.createElement('li');
      if (result.ok) {
        item.textContent = `${text} → ${result.value}`;
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
        error.hidden = true;
        error.removeAttribute('role');
        error.textContent = '';
        status.textContent = `Stored value: ${format.format(result.value)}`;
        input.value = format.format(result.value);
      } else {
        item.textContent = `${text} → error: ${result.code}`;
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', error.id);
        error.hidden = false;
        error.setAttribute('role', 'alert');
        error.textContent = result.message;
      }
      log.append(item);
    };
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') commit(input.value);
    });
    const buttons = ['1 234,5', '1.234', '1,234.5'].map((sample) => {
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = `Paste ${sample}`;
      button.addEventListener('click', () => {
        input.value = sample;
        commit(sample);
      });
      return button;
    });
    target.append(label, error, ...buttons, status, log);
  },
} satisfies Example;
