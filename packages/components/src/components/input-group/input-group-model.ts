export interface WarInputGroupOption {
  value: string;
  label: string;
}

/** One control inside the group. */
export interface WarInputGroupPart {
  name: string;
  label?: string;
  type?: string;
  placeholder?: string;
  value?: string;
  inputmode?: string;
  autocomplete?: string;
  maxLength?: number;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  /** Renders a select instead of an input. */
  options?: readonly WarInputGroupOption[];
  width?: string;
  min?: number;
  max?: number;
  step?: number;
}

export type WarInputGroupValues = Record<string, string>;

export interface WarInputGroupAddon {
  id: string;
  content: string;
  side?: 'start' | 'end';
  order?: number;
  hidden?: boolean;
  label?: string;
}

export interface WarInputGroupMenuItem {
  id: string;
  label: string;
}

export interface WarInputGroupToggle {
  id: string;
  label: string;
  pressed?: boolean;
  /** Renders a switch instead of a toggle button. */
  switch?: boolean;
}

export interface WarInputGroupRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

export interface WarInputGroupSuggestion {
  label: string;
  /** Parts to fill when picked. */
  values?: WarInputGroupValues;
}

/** Ready-made field built from the group. */
export interface WarInputGroupPatternDefinition {
  parts: readonly WarInputGroupPart[];
  prefix?: string;
  suffix?: string;
  normalize?: (value: string, part: string) => string;
  validate?: (values: WarInputGroupValues) => string;
}

export const countries: Record<
  string,
  { dial: string; flag: string; groups: readonly number[] }
> = {
  US: { dial: '1', flag: '🇺🇸', groups: [3, 3, 4] },
  CO: { dial: '57', flag: '🇨🇴', groups: [3, 3, 4] },
  ES: { dial: '34', flag: '🇪🇸', groups: [3, 3, 3] },
  FR: { dial: '33', flag: '🇫🇷', groups: [1, 2, 2, 2, 2] },
};

export function formatPhone(raw: string, country: string): string {
  let digits = raw.replace(/\D/g, '');
  const groups = countries[country]?.groups ?? [3, 3, 4];
  const out: string[] = [];
  for (const size of groups) {
    if (!digits) break;
    out.push(digits.slice(0, size));
    digits = digits.slice(size);
  }
  return out.join(' ');
}

export function toE164(raw: string, country: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits ? `+${countries[country]?.dial ?? '1'}${digits}` : '';
}

export function phoneValid(raw: string, country: string): boolean {
  const total = (countries[country]?.groups ?? [3, 3, 4]).reduce(
    (sum, size) => sum + size,
    0,
  );
  return raw.replace(/\D/g, '').length === total;
}

export const defaultRules: readonly WarInputGroupRule[] = [
  { id: 'length', label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { id: 'upper', label: 'An upper case letter', test: (v) => /[A-Z]/.test(v) },
  { id: 'number', label: 'A number', test: (v) => /\d/.test(v) },
  { id: 'symbol', label: 'A symbol', test: (v) => /[^A-Za-z0-9]/.test(v) },
];

function hexToRgb(hex: string): [number, number, number] | undefined {
  const match = /^#?([\da-f]{6})$/i.exec(hex.trim());
  if (!match) return undefined;
  const n = parseInt(match[1]!, 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

/** `#rrggbb` from hex or `rgb()` text, or an empty string. */
export function parseColor(text: string): string {
  const rgb = /^rgb\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)\s*\)$/i.exec(text.trim());
  const channels = rgb
    ? (rgb.slice(1, 4).map(Number) as [number, number, number])
    : hexToRgb(text);
  if (!channels || channels.some((c) => c > 255)) return '';
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

export function formatColor(hex: string, format: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const fn = 'rgb';
  if (format === fn) return `${fn}(${rgb.join(', ')})`;
  return hex.toLowerCase();
}

export const patterns = new Map<string, WarInputGroupPatternDefinition>([
  [
    'currency',
    {
      parts: [
        {
          name: 'currency',
          label: 'Currency',
          options: ['USD', 'EUR', 'JPY', 'COP'].map((v) => ({
            value: v,
            label: v,
          })),
          value: 'USD',
        },
        { name: 'amount', label: 'Amount', inputmode: 'decimal' },
      ],
    },
  ],
  [
    'phone',
    {
      parts: [
        {
          name: 'country',
          label: 'Country',
          options: Object.entries(countries).map(([code, c]) => ({
            value: code,
            label: `${c.flag} +${c.dial}`,
          })),
          value: 'US',
        },
        {
          name: 'number',
          label: 'Phone number',
          type: 'tel',
          inputmode: 'tel',
          autocomplete: 'tel-national',
        },
      ],
    },
  ],
  [
    'url',
    {
      parts: [
        { name: 'protocol', label: 'Protocol', options: [] },
        { name: 'host', label: 'Address', inputmode: 'url' },
      ],
      normalize: (value) => value.trim().replace(/^[a-z]+:\/\//i, ''),
    },
  ],
  [
    'password',
    {
      parts: [
        {
          name: 'password',
          label: 'Password',
          type: 'password',
          autocomplete: 'new-password',
        },
      ],
    },
  ],
  ['search', { parts: [{ name: 'query', label: 'Search', type: 'search' }] }],
  ['tags', { parts: [{ name: 'tag', label: 'Add a tag' }] }],
  [
    'date',
    {
      parts: [
        { name: 'text', label: 'Date (YYYY-MM-DD)', placeholder: 'YYYY-MM-DD' },
        { name: 'picker', label: 'Pick a date', type: 'date', width: '10rem' },
      ],
    },
  ],
  ['otp', { parts: [] }],
  [
    'quantity',
    {
      parts: [
        { name: 'quantity', label: 'Quantity', type: 'number', width: '6rem' },
        { name: 'slider', label: 'Quantity slider', type: 'range' },
      ],
    },
  ],
  [
    'color',
    {
      parts: [
        {
          name: 'swatch',
          label: 'Colour picker',
          type: 'color',
          width: '3rem',
        },
        { name: 'color', label: 'Colour value' },
      ],
    },
  ],
  [
    'address',
    {
      parts: [
        { name: 'street', label: 'Street', autocomplete: 'street-address' },
        { name: 'city', label: 'City', autocomplete: 'address-level2' },
        { name: 'zip', label: 'Postal code', autocomplete: 'postal-code' },
      ],
    },
  ],
]);

export function pseudo(text: string): string {
  const map: Record<string, string> = {
    a: 'á',
    e: 'é',
    i: 'í',
    o: 'ó',
    u: 'ú',
    c: 'ç',
    n: 'ñ',
  };
  return `⟦${text.replace(/[aeioucn]/g, (c) => map[c]!)}~~⟧`;
}

interface TestableGroup extends HTMLElement {
  values: WarInputGroupValues;
  updateComplete: Promise<unknown>;
  getState(): unknown;
}

/** DOM helpers for tests in any framework. */
export const warInputGroupTestUtils = {
  async setData(group: HTMLElement, values: WarInputGroupValues) {
    const target = group as TestableGroup;
    target.values = values;
    await target.updateComplete;
    return target.getState();
  },
  /** Types into a part the way a user would. */
  async interact(group: HTMLElement, part: string, text: string) {
    const target = group as TestableGroup;
    await target.updateComplete;
    const input = target.shadowRoot?.querySelector<HTMLInputElement>(
      `[data-part="${part}"]`,
    );
    if (!input) throw new Error(`No part named ${part}`);
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await target.updateComplete;
    return target.getState();
  },
};
