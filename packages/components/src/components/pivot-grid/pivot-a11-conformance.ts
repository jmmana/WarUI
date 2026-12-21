/** Conformance report entry for the published report page. */
export interface WarPivotGridConformanceEntry {
  criterion: string;
  name: string;
  level: 'A' | 'AA';
  status: 'supports' | 'partially supports' | 'not applicable';
  evidence: string;
  test: string;
}


export const CONFORMANCE_REPORT: readonly WarPivotGridConformanceEntry[] = [
  {
    criterion: '1.3.1',
    name: 'Info and Relationships',
    level: 'A',
    status: 'supports',
    evidence: 'grid/treegrid roles, header associations, aria-level',
    test: 'pivot-grid-a11.test.ts F01-F03',
  },
  {
    criterion: '1.4.1',
    name: 'Use of Color',
    level: 'A',
    status: 'supports',
    evidence: 'negative sign, conditional icons',
    test: 'F15',
  },
  {
    criterion: '1.4.3',
    name: 'Contrast (Minimum)',
    level: 'AA',
    status: 'supports',
    evidence: 'auditContrast on built-in tokens',
    test: 'F15',
  },
  {
    criterion: '1.4.10',
    name: 'Reflow',
    level: 'AA',
    status: 'supports',
    evidence: 'data grid scrolls in two directions',
    test: 'F16',
  },
  {
    criterion: '1.4.11',
    name: 'Non-text Contrast',
    level: 'AA',
    status: 'supports',
    evidence: 'focus ring 3:1',
    test: 'F07',
  },
  {
    criterion: '1.4.12',
    name: 'Text Spacing',
    level: 'AA',
    status: 'supports',
    evidence: 'wrap mode and auto row height',
    test: 'F16',
  },
  {
    criterion: '1.4.13',
    name: 'Content on Hover or Focus',
    level: 'AA',
    status: 'supports',
    evidence: 'dismissible, hoverable tooltip',
    test: 'F16',
  },
  {
    criterion: '2.1.1',
    name: 'Keyboard',
    level: 'A',
    status: 'supports',
    evidence: 'roving focus, expand keys, move menu',
    test: 'F04-F06',
  },
  {
    criterion: '2.1.2',
    name: 'No Keyboard Trap',
    level: 'A',
    status: 'supports',
    evidence: 'Tab leaves the grid',
    test: 'F04',
  },
  {
    criterion: '2.1.4',
    name: 'Character Key Shortcuts',
    level: 'A',
    status: 'supports',
    evidence: 'off by default, remappable',
    test: 'F17',
  },
  {
    criterion: '2.4.7',
    name: 'Focus Visible',
    level: 'AA',
    status: 'supports',
    evidence: 'outline ring',
    test: 'F07',
  },
  {
    criterion: '2.4.11',
    name: 'Focus Not Obscured (Minimum)',
    level: 'AA',
    status: 'supports',
    evidence: 'scroll-padding below sticky headers',
    test: 'F05, F07',
  },
  {
    criterion: '2.5.2',
    name: 'Pointer Cancellation',
    level: 'A',
    status: 'supports',
    evidence: 'up-event activation',
    test: 'F19',
  },
  {
    criterion: '2.5.7',
    name: 'Dragging Movements',
    level: 'AA',
    status: 'supports',
    evidence: 'move menu and pick-up mode',
    test: 'F09',
  },
  {
    criterion: '2.5.8',
    name: 'Target Size (Minimum)',
    level: 'AA',
    status: 'supports',
    evidence: 'density targets 24px+',
    test: 'F19',
  },
  {
    criterion: '3.1.2',
    name: 'Language of Parts',
    level: 'AA',
    status: 'supports',
    evidence: 'lang on root when locale differs',
    test: 'F20',
  },
  {
    criterion: '4.1.2',
    name: 'Name, Role, Value',
    level: 'A',
    status: 'supports',
    evidence: 'roles, aria-expanded, aria-sort',
    test: 'F01-F03, F13',
  },
  {
    criterion: '4.1.3',
    name: 'Status Messages',
    level: 'AA',
    status: 'supports',
    evidence: 'single polite live region',
    test: 'F11',
  },
  {
    criterion: '2.2.2',
    name: 'Pause, Stop, Hide',
    level: 'A',
    status: 'not applicable',
    evidence: 'no auto-moving content',
    test: 'n/a',
  },
];


export const SCREEN_READER_MATRIX: readonly {
  reader: string;
  browser: string;
  date: string;
  result: string;
}[] = [
  {
    reader: 'NVDA',
    browser: 'Firefox, Chrome',
    date: 'pending',
    result: 'manual pass scheduled',
  },
  {
    reader: 'JAWS',
    browser: 'Chrome',
    date: 'pending',
    result: 'manual pass scheduled',
  },
  {
    reader: 'VoiceOver',
    browser: 'Safari macOS/iOS',
    date: 'pending',
    result: 'manual pass scheduled',
  },
  {
    reader: 'TalkBack',
    browser: 'Chrome',
    date: 'pending',
    result: 'manual pass scheduled',
  },
];
