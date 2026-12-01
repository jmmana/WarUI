import type { Example } from '../../lib/examples.js';
// TODO: import from '@warlockcode/warui' once the package index exports WarCalendarShell.
import {
  WarCalendarShell,
  type WarCalendarDensity,
} from '../../../../../packages/components/src/calendar/war-calendar-shell.js';
import { choice, field, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendarShell } from '@warlockcode/warui';

const calendar = new WarCalendarShell(host, { density: 'compact', themeClass: 'brand' });
calendar.mount();

// Tokens apply instantly, without a re-render.
host.style.setProperty('--war-cal-header-bg', '#e8f0fe');
host.style.setProperty('--war-cal-radius', '12px');
host.style.setProperty('--war-cal-color-scheme', 'dark');

calendar.setOptions({ density: 'comfortable' });`;

const regions = ['header', 'toolbar', 'body', 'footer'] as const;

export default {
  featureId: 'CALE-A01-F22',
  title: 'Shell theming and density',
  description:
    'Theme the calendar shell with documented --war-cal-* custom properties and choose a compact, normal or comfortable density.',
  expectedBehavior:
    'Colour, radius and colour-scheme changes apply instantly without re-rendering. A density change updates region padding and body row heights and schedules exactly one batched layout pass. Unset or default tokens use the CSS fallbacks. In forced-colors mode system colours and region borders are used.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'density',
      description:
        "Region padding and row height preset: 'compact', 'normal' (default) or 'comfortable'. Interactive controls keep a 24px minimum size.",
      type: "'compact' | 'normal' | 'comfortable'",
    },
    {
      kind: 'Option',
      name: 'themeClass',
      description: 'Space separated class names added to the calendar root.',
      type: 'string',
    },
    {
      kind: 'CSS custom properties',
      name: '--war-cal-*',
      description:
        'bg, fg, color-scheme, border-color, border-width, radius, header-bg, toolbar-bg, body-bg, footer-bg, region-padding-block, region-padding-inline, row-height, control-min-size and sticky-shadow (applies to elements with data-sticky). See WAR_CALENDAR_TOKENS.',
      type: 'CSS',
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
    const host = doc.createElement('div');
    host.style.maxInlineSize = '32rem';
    const toolbarButton = doc.createElement('button');
    toolbarButton.type = 'button';
    toolbarButton.textContent = 'Today';
    const calendar = new WarCalendarShell(host, {
      toolbarContent: toolbarButton,
      footerContent: 'Footer',
    });
    calendar.mount();

    const colours = regions.map((region) =>
      field(doc, `${region} background`, 'color', '#ffffff', (value) =>
        host.style.setProperty(`--war-cal-${region}-bg`, value),
      ),
    );
    target.append(
      choice(
        doc,
        'Density',
        ['compact', 'normal', 'comfortable'],
        'normal',
        (value) => calendar.setOptions({ density: value as WarCalendarDensity }),
      ),
      ...colours,
      field(
        doc,
        'Border radius',
        'range',
        '0',
        (value) => host.style.setProperty('--war-cal-radius', `${value}px`),
        { min: 0, max: 24 },
      ),
      toggle(doc, 'Dark scheme', false, (checked) =>
        host.style.setProperty(
          '--war-cal-color-scheme',
          checked ? 'dark' : 'light dark',
        ),
      ),
      host,
    );
  },
} satisfies Example;