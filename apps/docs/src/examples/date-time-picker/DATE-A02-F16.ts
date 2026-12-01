import { pickerExample, text } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F16',
  title: 'Automatic responsive variant switching',
  description:
    'With variant="auto" the picker follows a media query and switches between the desktop popup and the mobile sheet.',
  expectedBehavior:
    'Resizing the browser across the breakpoint switches the active variant badge and logs a war-variant-change event. The buttons move the breakpoint relative to the current viewport so the switch can be seen without resizing. A custom mobileQuery replaces the breakpoint.',
  controls: [
    text('mobileBreakpoint', 'mobileBreakpoint', '600'),
    text('mobileQuery', 'mobileQuery (optional)', ''),
  ],
  api: [
    {
      kind: 'Property',
      name: 'variant',
      type: "'auto'",
      description: 'Follow the media query.',
    },
    {
      kind: 'Property',
      name: 'mobileBreakpoint',
      type: 'number',
      description: 'Width below which the mobile variant is used.',
    },
    {
      kind: 'Property',
      name: 'mobileQuery',
      type: 'string',
      description: 'Media query overriding the breakpoint.',
    },
    {
      kind: 'Method',
      name: 'getActiveVariant()',
      type: "() => 'desktop' | 'mobile'",
      description: 'Variant in force.',
    },
  ],
  attributes: [
    ['variant', 'auto'],
    ['mobile-breakpoint', '600'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    variant: 'auto',
    mobileBreakpoint: Number(v.mobileBreakpoint),
    ...(String(v.mobileQuery) === ''
      ? {}
      : { mobileQuery: String(v.mobileQuery) }),
  }),
  setup(h, v) {
    h.note('viewport width', String(h.doc.defaultView?.innerWidth ?? 0));
    h.button('Breakpoint above the viewport (mobile)', () => {
      h.el.mobileBreakpoint = (h.doc.defaultView?.innerWidth ?? 0) + 1;
    });
    h.button('Breakpoint below the viewport (desktop)', () => {
      h.el.mobileBreakpoint = 1;
    });
  },
  describe: (h) => 'active variant = ' + h.el.getActiveVariant(),
});
