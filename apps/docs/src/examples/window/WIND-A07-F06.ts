import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F06',
  title: 'Item semantics',
  description:
    'Each taskbar entry has a name, its position in the set and its current or minimized state.',
  expected: 'Minimize one and print what each entry exposes.',
  windows: [
    { heading: 'Mail', x: '20', y: '20' },
    { heading: 'Chart', x: '200', y: '60' },
  ],
  setup: ({ stage, button, log }) => {
    const bar = stage.ownerDocument.createElement('war-window-taskbar');
    stage.after(bar);
    button('Read entries', () => {
      for (const entry of bar.shadowRoot?.querySelectorAll('[part=entry]') ??
        [])
        log(
          `${entry.textContent?.replace(/\s+/g, ' ').trim()} ${entry.getAttribute('aria-posinset')}/${entry.getAttribute('aria-setsize')} current=${entry.getAttribute('aria-current')}`,
        );
    });
  },
});
