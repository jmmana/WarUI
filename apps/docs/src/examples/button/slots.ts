import {
  button,
  buttonExample,
  buttonSource,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'slots',
    title: 'Button start and end slots',
    description: 'Give the label a leading or trailing visual cue.',
    expectedBehavior:
      'The slots follow the inline direction. Decorative arrows do not change the accessible name.',
    controls: [
      {
        name: 'end',
        label: 'Show trailing cue',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, { end }) {
      const doc = target.ownerDocument;
      const control = button(doc, 'Continue');
      for (const [name, glyph] of [
        ['start', '＋'],
        ['end', '›'],
      ] as const) {
        if (name === 'end' && !end) continue;
        const slot = doc.createElement('span');
        slot.slot = name;
        slot.setAttribute('aria-hidden', 'true');
        slot.textContent = glyph;
        control.append(slot);
      }
      target.append(control);
    },
  },
  (frame) => {
    if (frame === 'vue')
      return buttonSource(
        frame,
        '<template #start><span aria-hidden="true">＋</span></template>Continue<template #end><span aria-hidden="true">›</span></template>',
      );
    if (frame === 'blazor')
      return buttonSource(
        frame,
        '<ChildContent>Continue</ChildContent><StartContent><span aria-hidden="true">＋</span></StartContent><EndContent><span aria-hidden="true">›</span></EndContent>',
      );
    return buttonSource(
      frame,
      '<span slot="start" aria-hidden="true">＋</span>Continue<span slot="end" aria-hidden="true">›</span>',
    );
  },
);
