import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F13',
  title: 'Popup placement and container options',
  description:
    'The popup is positioned with Floating UI: it flips and shifts to stay inside the viewport and renders in the top layer so scroll containers do not clip it.',
  expectedBehavior:
    'In the scroll box the popup opens upward when there is no room below. placement picks the preferred side. closeOnSelect decides whether a pick closes the popup. The popup uses the browser top layer; portalTarget="inline" keeps it in place in the page.',
  controls: [
    select('placement', 'placement', 'bottom-start', [
      'bottom-start',
      'bottom-end',
      'top-start',
      'top-end',
    ]),
    check('closeOnSelect', 'closeOnSelect', true),
    check('inline', 'portalTarget="inline"', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'placement',
      type: 'string',
      description: 'Preferred popup side and alignment.',
    },
    {
      kind: 'Property',
      name: 'closeOnSelect',
      type: 'boolean',
      description: 'Close after a final selection.',
    },
    {
      kind: 'Property',
      name: 'portalTarget',
      type: "'inline'",
      description: 'Keeps the popup out of the top layer.',
    },
    {
      kind: 'Event',
      name: 'war-open / war-close',
      type: '{ reason }',
      description: 'Popup lifecycle.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['placement', 'bottom-start'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    placement: v.placement,
    closeOnSelect: v.closeOnSelect,
    portalTarget: v.inline ? 'inline' : undefined,
  }),
  setup(h, v) {
    const box = h.doc.createElement('div');
    box.style.cssText =
      'block-size: 7rem; overflow: auto; border: 1px solid; padding: 0.5rem';
    const filler = h.doc.createElement('div');
    filler.style.blockSize = '8rem';
    box.append(filler, h.el);
    h.toolbar.after(box);
    h.button('Open popup', () => {
      h.el.show();
    });
  },
});
