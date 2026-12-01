import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { WarCalendarLayout } from '../../../../../packages/components/src/calendar/war-calendar-layout.js';
import { choice, slider } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar, WarCalendarLayout } from '@warlockcode/warui';

const calendar = new WarCalendar(document.querySelector('#host'));
calendar.mount();

const layout = new WarCalendarLayout(calendar, {
  sizing: 'aspect',
  aspectRatio: 1.35, // or '27/20'
  aspectTarget: 'root', // or 'body'
});
layout.attach();

layout.setOptions({ aspectRatio: '16/9' });`;

export default {
  featureId: 'CALE-A01-F07',
  title: 'Aspect-ratio sizing mode',
  description:
    'The calendar derives its height from its width using a configured ratio, so month grids stay balanced in fluid columns.',
  expectedBehavior:
    'The height recalculates as the container width or the ratio changes. With aspectTarget "body" the ratio applies only to the grid and the chrome height is added on top. With "root" the whole calendar keeps the ratio. If the chrome exceeds the height, the body scrolls instead of being clipped.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'sizing',
      description:
        "Set to 'aspect' to derive the height from the width. Other modes are handled elsewhere.",
      type: "'fixed' | 'auto' | 'fill' | 'aspect'",
    },
    {
      kind: 'Option',
      name: 'aspectRatio',
      description:
        'Width divided by height, as a number or a "w/h" string. Zero, negative, non-finite or malformed values fall back to 1.35 with a warning.',
      type: 'number | string',
    },
    {
      kind: 'Option',
      name: 'aspectTarget',
      description:
        "'root' applies the ratio to the whole calendar; 'body' applies it to the grid and adds the header, toolbar and footer height on top.",
      type: "'root' | 'body'",
    },
    {
      kind: 'Method',
      name: 'refresh',
      description:
        'Re-measures and re-applies sizing. A ResizeObserver does this automatically; call it after changing region content.',
      type: '() => void',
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
    const container = doc.createElement('div');
    container.style.cssText = 'inline-size:700px;border:1px dashed currentColor';
    const calendar = new WarCalendar(container, {
      toolbarContent: 'Toolbar',
      footerContent: 'Footer',
    });
    calendar.mount();
    const layout = new WarCalendarLayout(calendar, {
      sizing: 'aspect',
      aspectRatio: 1.35,
      aspectTarget: 'root',
    });
    layout.attach();

    const readout = doc.createElement('output');
    readout.setAttribute('aria-label', 'Measured size');
    const root = calendar.getRegionElement('body')?.parentElement ?? null;
    const update = () => {
      const box = root?.getBoundingClientRect();
      readout.textContent = box
        ? `Width ${Math.round(box.width)}px, height ${Math.round(box.height)}px`
        : '';
    };
    if (root && typeof ResizeObserver === 'function') {
      new ResizeObserver(update).observe(root);
    }
    const apply = () => {
      layout.refresh();
      update();
    };

    target.append(
      slider(doc, 'aspectRatio', { min: 0.5, max: 3, step: 0.05, value: 1.35 }, (value) => {
        layout.setOptions({ aspectRatio: value });
        update();
      }),
      choice(doc, 'aspectTarget', ['root', 'body'] as const, 'root', (value) => {
        layout.setOptions({ aspectTarget: value });
        update();
      }),
      slider(doc, 'Container width', { min: 300, max: 1000, step: 10, value: 700 }, (value) => {
        container.style.inlineSize = `${value}px`;
        apply();
      }),
      container,
      readout,
    );
    update();
  },
} satisfies Example;