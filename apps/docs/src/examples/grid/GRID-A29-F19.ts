import {
  createClipboardPaste,
  createGrid,
  createGridHtmlRenderer,
  createGridHtmlSanitizer,
  createGridPatternFilter,
  createGridSecurityEvents,
  renderGridImage,
  renderGridLink,
  sanitizeGridImport,
  type GridSecurityEvent,
  type GridSecurityEventType,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const events = createGridSecurityEvents({ onSecurityEvent: (e) => siem.push(e), redactValues: true });
createGridPatternFilter({ mode: 'regex', onFilterRejected: events.bridge('filter-rejected', appHandler) });`;

const rank = { info: 0, warning: 1, critical: 2 } as const;

type Trigger = { type: GridSecurityEventType; label: string };
const triggers: readonly Trigger[] = [
  { type: 'html-sanitized', label: 'Sanitize HTML' },
  { type: 'url-blocked', label: 'Block URL' },
  { type: 'image-blocked', label: 'Block image' },
  { type: 'export-guarded', label: 'Guard export formula' },
  { type: 'paste-rejected', label: 'Reject paste' },
  { type: 'filter-rejected', label: 'Reject filter' },
  { type: 'import-rejected', label: 'Reject import' },
  { type: 'expression-rejected', label: 'Reject expression' },
  { type: 'query-rejected', label: 'Reject query' },
  { type: 'sensitive-reveal', label: 'Reveal sensitive value' },
];

export default {
  featureId: 'GRID-A29-F19',
  title: 'Security event hooks',
  description:
    'One local event stream for sanitized HTML, blocked URLs, guarded exports, rejected pastes and filters, and sensitive reveals. Nothing is transmitted.',
  expectedBehavior:
    'Each trigger emits one typed event in the console. With redactValues on, string values show as length and hash placeholders.',
  controls: [
    {
      name: 'redactValues',
      label: 'redactValues',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'severity',
      label: 'Minimum severity',
      type: 'select',
      default: 'info',
      options: [
        { label: 'Info and above', value: 'info' },
        { label: 'Warning and above', value: 'warning' },
        { label: 'Critical only', value: 'critical' },
      ],
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createGridSecurityEvents',
      description: 'Creates the local event hub.',
    },
    {
      kind: 'Property',
      name: 'onSecurityEvent',
      description: 'Receives every event synchronously.',
    },
    {
      kind: 'Property',
      name: 'securityEvent.type',
      description: 'Stable event type string.',
    },
    {
      kind: 'Property',
      name: 'securityEvent.severity',
      description: 'info, warning or critical.',
    },
    {
      kind: 'Property',
      name: 'securityEvent.detail',
      description: 'Frozen, redacted detail object.',
    },
    {
      kind: 'Property',
      name: 'securityEvents.redactValues',
      description: 'Defaults to true.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    const minimum = rank[values.severity as keyof typeof rank] ?? 0;

    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Security event console');
    log.tabIndex = 0;
    log.style.cssText =
      'max-height:16rem;overflow:auto;margin:.75rem 0;padding:.5rem 1.5rem;border:1px solid currentColor;font-family:monospace;font-size:.85rem';

    const events = createGridSecurityEvents({
      redactValues: values.redactValues === true,
      onSecurityEvent(event: GridSecurityEvent) {
        if (rank[event.severity] < minimum) return;
        const item = doc.createElement('li');
        item.textContent = `#${event.sequence} ${event.type} [${event.severity}] ${JSON.stringify(event.detail)}`;
        log.append(item);
        log.scrollTop = log.scrollHeight;
      },
    });

    const cell = () => doc.createElement('td');
    const grid = createGrid({
      rows: [{ id: 1, a: 'x' }],
      getRowId: (r) => r.id,
      columns: [{ id: 'a', field: 'a' }],
    });
    const actions: Record<GridSecurityEventType, () => void> = {
      'html-sanitized': () => {
        createGridHtmlRenderer({
          sanitizer: createGridHtmlSanitizer(),
          onSanitized: events.bridge('html-sanitized'),
        })(cell(), '<b onclick="steal()">hi</b><script>1</script>', 'html');
      },
      'url-blocked': () => {
        renderGridLink(cell(), 'javascript:alert(1)', undefined, {
          onUrlBlocked: events.bridge('url-blocked'),
        });
      },
      'image-blocked': () => {
        renderGridImage(cell(), 'javascript:alert(1)', {
          alt: 'demo',
          onImageBlocked: events.bridge('image-blocked'),
        });
      },
      // The export guard runs inside a download. The demo reports the same
      // detail shape without creating a file.
      'export-guarded': () => {
        events.emit('export-guarded', {
          columnId: 'link',
          format: 'csv',
          value: '=HYPERLINK("https://example.invalid","x")',
        });
      },
      'paste-rejected': () => {
        createClipboardPaste(grid, {
          maxPasteCells: 1,
          setValue: () => undefined,
          onPasteRejected: events.bridge('paste-rejected'),
        }).paste({ text: 'one\ttwo\tthree' }, { rowIndex: 0, columnIndex: 0 });
      },
      'filter-rejected': () => {
        createGridPatternFilter({
          mode: 'regex',
          onFilterRejected: events.bridge('filter-rejected'),
        }).compile('(a+)+$');
      },
      'import-rejected': () => {
        sanitizeGridImport('[{"__proto__":{"admin":true}}]', {
          onImportRejected: events.bridge('import-rejected'),
        });
      },
      'expression-rejected': () => {
        events.emit('expression-rejected', {
          code: 'unknown-function',
          expression: 'fetch("https://example.invalid")',
        });
      },
      'query-rejected': () => {
        events.emit('query-rejected', {
          code: 'too-deep',
          path: 'filter.and.or.and',
        });
      },
      'sensitive-reveal': () => {
        events.emit('sensitive-reveal', {
          columnId: 'ssn',
          value: '123-45-6789',
        });
      },
      'rate-limited': () => undefined,
    };

    const bar = doc.createElement('div');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Event triggers');
    for (const t of triggers) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = t.label;
      button.addEventListener('click', actions[t.type]);
      bar.append(button, ' ');
    }
    host.append(bar, log);
  },
} satisfies Example;
