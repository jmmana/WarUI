/* ---- keyboard map ---- */
export interface KeyRow {
  id: string;
  key: string;
  target: 'area' | 'hue' | 'alpha';
  channel: 's' | 'v' | 'h' | 'a';
  /** Expected change as a function of the step settings; null means "set to the value". */
  delta(step: number, large: number): number | { to: number };
  description: string;
}

export const KEYBOARD_MAP: readonly KeyRow[] = [
  {
    id: 'K01',
    key: 'ArrowRight',
    target: 'area',
    channel: 's',
    delta: (s) => s,
    description: 'Raise saturation by one step',
  },
  {
    id: 'K02',
    key: 'ArrowLeft',
    target: 'area',
    channel: 's',
    delta: (s) => -s,
    description: 'Lower saturation by one step',
  },
  {
    id: 'K03',
    key: 'ArrowUp',
    target: 'area',
    channel: 'v',
    delta: (s) => s,
    description: 'Raise brightness by one step',
  },
  {
    id: 'K04',
    key: 'ArrowDown',
    target: 'area',
    channel: 'v',
    delta: (s) => -s,
    description: 'Lower brightness by one step',
  },
  {
    id: 'K05',
    key: 'PageUp',
    target: 'area',
    channel: 'v',
    delta: (_s, l) => l,
    description: 'Raise brightness by the large step',
  },
  {
    id: 'K06',
    key: 'Home',
    target: 'hue',
    channel: 'h',
    delta: () => ({ to: 0 }),
    description: 'Jump the hue to 0',
  },
  {
    id: 'K07',
    key: 'End',
    target: 'hue',
    channel: 'h',
    delta: () => ({ to: 0 }),
    description: 'Jump the hue to its end (360 normalises to 0)',
  },
  {
    id: 'K08',
    key: 'ArrowRight',
    target: 'hue',
    channel: 'h',
    delta: (s) => s,
    description: 'Raise hue by one step',
  },
  {
    id: 'K09',
    key: 'PageDown',
    target: 'hue',
    channel: 'h',
    delta: (_s, l) => -l,
    description: 'Lower hue by the large step',
  },
  {
    id: 'K10',
    key: 'ArrowRight',
    target: 'alpha',
    channel: 'a',
    delta: () => 0.01,
    description: 'Raise opacity by one percent',
  },
];

export const TAB_ORDER = ['area', 'hue', 'alpha'] as const;
