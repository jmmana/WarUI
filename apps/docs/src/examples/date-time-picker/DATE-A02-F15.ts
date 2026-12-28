import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F15',
  title: 'Mobile variant (bottom sheet / full screen)',
  description:
    'The mobile variant presents the panel in a modal sheet with larger touch targets.',
  expectedBehavior:
    'Activating the trigger opens a modal dialog at the bottom of the screen (or full screen). Cells are at least 44px tall. Cancel and Escape close it. The mobile variant keeps the immediate commit mode and an editable field unless you ask: commitMode="confirm" waits for OK, and allowTyping=false makes the field read-only so no soft keyboard opens.',
  controls: [
    select('mobilePresentation', 'mobilePresentation', 'sheet', [
      'sheet',
      'fullscreen',
    ]),
    select('mode', 'mode', 'date', ['date', 'datetime', 'month']),
    check('confirm', 'commitMode="confirm"', true),
    check('readOnlyField', 'allowTyping=false', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'variant',
      type: "'auto' | 'desktop' | 'mobile'",
      description: 'Forces a variant.',
    },
    {
      kind: 'Property',
      name: 'mobilePresentation',
      type: "'sheet' | 'fullscreen'",
      description: 'Mobile layout.',
    },
    {
      kind: 'Property',
      name: 'commitMode',
      type: "'immediate' | 'confirm'",
      description: 'Commit workflow.',
    },
    {
      kind: 'Property',
      name: 'allowTyping',
      type: 'boolean',
      description: 'False makes the text field read-only.',
    },
  ],
  attributes: [
    ['variant', 'mobile'],
    ['mobile-presentation', 'sheet'],
  ],
  props: (v) => ({
    mode: v.mode,
    valueType: 'date',
    variant: 'mobile',
    mobilePresentation: v.mobilePresentation,
    commitMode: v.confirm ? 'confirm' : 'immediate',
    allowTyping: !v.readOnlyField,
  }),
  setup(h, v) {
    h.button('Open sheet', () => {
      h.el.show();
    });
  },
});
