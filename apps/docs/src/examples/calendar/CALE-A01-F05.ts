import type { Example } from '../../lib/examples.js';
import { WarSizedCalendar } from '../../../../../packages/components/src/calendar/war-calendar-sizing.js';
import { choice, eventLog, textField } from '../../lib/calendar-demo.js';

const source = `import { WarSizedCalendar } from '@warlockcode/warui';

const calendar = new WarSizedCalendar(host, { sizing: 'auto' });
calendar.on('contentHeight', ({ height }) => console.log(height));
calendar.mount();
calendar.setOptions({ maxHeight: '300px' }); // caps the height, body scrolls
calendar.setOptions({ maxHeight: null });    // back to growing with content`;

export default {
  featureId: 'CALE-A01-F05',
  title: 'Auto-height sizing mode',
  description:
    'The calendar grows vertically to fit its content with no internal body scroll, so the page itself scrolls.',
  expectedBehavior:
    'The calendar height matches its content and no inner scrollbar appears. Changing the footer size changes the height, the text below shifts accordingly and a contentHeight entry is logged. Entering a maxHeight caps the height and turns on internal scrolling in the body from that point. Month and week view switching is not part of this slice; the footer size stands in for content-driven height changes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "sizing: 'auto'",
      description:
        'The root has height auto. Without maxHeight the body does not scroll (scrollHeight equals clientHeight). Web fonts that load after first paint are handled by the same observer that reports contentHeight.',
      type: "'fixed' | 'auto' | 'fill'",
    },
    {
      kind: 'Option',
      name: 'maxHeight',
      description:
        'Caps the root height. When the content exceeds it, the body scrolls and the root height equals maxHeight. null removes the cap; invalid values are rejected and the previous value is kept.',
      type: 'number | string | null',
    },
    {
      kind: 'Event',
      name: 'contentHeight',
      description:
        'Fires with the new root height after a height change, at most once per animation frame. The initial height at mount is not reported.',
      type: '{ height: number }',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const text = (content: string) => {
      const p = doc.createElement('p');
      p.textContent = content;
      return p;
    };
    const host = doc.createElement('div');
    const calendar = new WarSizedCalendar(host, { sizing: 'auto' });
    const footer = (lines: number) => {
      if (lines === 0) return null;
      const box = doc.createElement('div');
      for (let i = 1; i <= lines; i += 1) box.append(text(`Footer line ${i}`));
      return box;
    };
    const log = eventLog(doc);
    calendar.on('contentHeight', ({ height }) =>
      log.write(`contentHeight: ${Math.round(height)}`),
    );
    calendar.mount();
    const sizes: Record<string, number> = { None: 0, Short: 3, Tall: 12 };
    target.append(
      choice(doc, 'Footer content', Object.keys(sizes), 'None', (value) =>
        calendar.setOptions({ footerContent: footer(sizes[value] ?? 0) }),
      ),
      textField(doc, 'maxHeight (e.g. 300px, empty for none)', '', (value) => {
        const trimmed = value.trim();
        calendar.setOptions({
          maxHeight:
            trimmed === ''
              ? null
              : /^\d+(\.\d+)?$/.test(trimmed)
                ? Number(trimmed)
                : trimmed,
        });
      }),
      text('Article text before the calendar. The page scrolls, not the widget.'),
      host,
      text('Article text after the calendar. It moves when the calendar height changes.'),
      log.element,
    );
  },
} satisfies Example;