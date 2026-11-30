import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'rtl',
    title: 'Right-to-left button layout',
    description:
      'Set text direction on the container to mirror the button layout.',
    expectedBehavior:
      'In right-to-left mode, the leading cue moves to the inline start on the right.',
    controls: [choice('direction', 'Example direction', 'rtl', ['rtl', 'ltr'])],
    render(target, { direction }) {
      const doc = target.ownerDocument;
      const scope = doc.createElement('div');
      scope.dir = String(direction);
      const control = button(doc, 'متابعة');
      control.lang = 'ar';
      const cue = doc.createElement('span');
      cue.slot = 'start';
      cue.textContent = '＋';
      cue.setAttribute('aria-hidden', 'true');
      control.append(cue);
      scope.append(control);
      target.append(scope);
    },
  },
  (frame) => {
    const cue = '<span aria-hidden="true">＋</span>';
    const label =
      frame === 'blazor'
        ? `<ChildContent>متابعة</ChildContent><StartContent>${cue}</StartContent>`
        : frame === 'vue'
          ? `<template #start>${cue}</template>متابعة`
          : '<span slot="start" aria-hidden="true">＋</span>متابعة';
    return `<div dir="rtl" lang="ar">\n  ${buttonSource(frame, label)}\n</div>`;
  },
);
