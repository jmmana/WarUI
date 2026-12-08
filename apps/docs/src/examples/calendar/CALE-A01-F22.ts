import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { choice, slider, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { density: 'comfortable', themeClass: 'brand' });
calendar.mount();
host.style.setProperty('--war-cal-header-bg', 'Canvas');
host.style.setProperty('--war-cal-radius', '8px');`;

export default {
  featureId: "CALE-A01-F22",
  title: "Shell theming with custom properties and density",
  description:
    "Theme the shell with --war-cal-* custom properties, a theme class and three densities.",
  expectedBehavior:
    "Token changes apply instantly without a re-render. Density changes the region padding and row heights, and auto-height recalculates in one layout pass.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "density",
      description:
        "'compact', 'normal' or 'comfortable': scales the region padding and the slot height.",
      type: "'compact' | 'normal' | 'comfortable'",
    },
    {
      kind: "Property",
      name: "themeClass",
      description:
        "Extra class on the root for theme hooks.",
      type: "string | null",
    },
    {
      kind: "Property",
      name: "--war-cal-bg / -fg / -radius / -region-padding / -header-bg / -toolbar-bg / -footer-bg / -body-bg",
      description:
        "Custom properties read by the shell; each has a system-colour default so forced-colors and dark schemes work.",
      type: "CSS",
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
    host.style.maxInlineSize = '640px';
    const calendar = new WarCalendar(host, { sizing: 'auto', toolbarContent: 'Toolbar', footerContent: 'Footer' });
    calendar.mount();
    const passes = doc.createElement('output');
    const set = (name: string, value: string) => host.style.setProperty(name, value);
    const color = (label: string, name: string) => {
      const input = doc.createElement('input');
      input.type = 'color';
      input.value = '#808080';
      input.addEventListener('input', () => set(name, input.value));
      const wrapper = doc.createElement('label');
      wrapper.append(`${label} `, input);
      return wrapper;
    };
    target.append(
      choice(doc, 'density', ['compact', 'normal', 'comfortable'], 'normal', (v) => {
        const before = calendar.layoutPasses;
        calendar.setOptions({ density: v as 'compact' | 'normal' | 'comfortable' });
        calendar.flush();
        passes.textContent = ` layout passes for this change: ${calendar.layoutPasses - before}`;
      }),
      passes,
      color('Header background', '--war-cal-header-bg'),
      color('Toolbar background', '--war-cal-toolbar-bg'),
      color('Footer background', '--war-cal-footer-bg'),
      slider(doc, 'Border radius (px)', 0, 24, 0, (v) => set('--war-cal-radius', `${v}px`)),
      toggle(doc, 'Dark scheme', false, (checked) => (host.style.colorScheme = checked ? 'dark' : 'light')),
      host,
    );
  },
} satisfies Example;
