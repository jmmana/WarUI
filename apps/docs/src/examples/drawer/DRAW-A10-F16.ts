import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F16',
  title: 'Directional icon mirroring',
  description:
    'Slotted icons marked data-war-directional flip in right-to-left; the close icon and other icons stay as they are.',
  expected:
    'In rtl the back arrow points right; the marked custom icon flips only with the attribute, the help icon never does.',
  attributes: [['placement', 'start']],
  controls: [
    {
      name: 'dir',
      label: 'Direction',
      type: 'select',
      default: 'ltr',
      options: [
        { value: 'ltr', label: 'ltr' },
        { value: 'rtl', label: 'rtl' },
      ],
    },
  ],
  setup: (drawer) => {
    const doc = drawer.ownerDocument;
    const make = (text: string, directional: boolean) => {
      const icon = doc.createElement('span');
      icon.slot = 'header';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = text;
      if (directional) icon.dataset.warDirectional = '';
      return icon;
    };
    drawer.append(make('\u2190', true), make('?', false));
  },
});
