import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A05-F02',
  'Iframes and embedded content',
  'While dragging, panes ignore the pointer so an iframe cannot swallow the drag.',
  {
    setup: ({ s, log, button, el }) => {
      const frame = el('iframe', '', {
        title: 'Embedded page',
        srcdoc: '<p>Inside a frame</p>',
        style: 'border:0;inline-size:100%;block-size:100%',
        'data-title': 'Frame',
      });
      s.lastElementChild!.replaceWith(frame);
      button('Start a drag', async () => {
        const bar =
          s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;
        bar.dispatchEvent(
          new PointerEvent('pointerdown', {
            pointerId: 9,
            button: 0,
            clientX: bar.getBoundingClientRect().x,
          }),
        );
        await s.updateComplete;
        log(
          `pane pointer-events: ${getComputedStyle(s.shadowRoot!.querySelector('.pane')!).pointerEvents}`,
        );
        bar.dispatchEvent(
          new PointerEvent('pointerup', { pointerId: 9, clientX: 0 }),
        );
        await s.updateComplete;
        log(
          `after: ${getComputedStyle(s.shadowRoot!.querySelector('.pane')!).pointerEvents}`,
        );
      });
    },
    code: "const frame = el('iframe', '', { title: 'Embedded page', srcdoc: '<p>Inside a frame</p>', style: 'border:0;inline-size:100%;block-size:100%', 'data-title': 'Frame' });\ns.lastElementChild!.replaceWith(frame);\nbutton('Start a drag', async () => { const bar = s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!; bar.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9, button: 0, clientX: bar.getBoundingClientRect().x })); await s.updateComplete; log(`pane pointer-events: ${getComputedStyle(s.shadowRoot!.querySelector('.pane')!).pointerEvents}`); bar.dispatchEvent(new PointerEvent('pointerup', { pointerId: 9, clientX: 0 })); await s.updateComplete; log(`after: ${getComputedStyle(s.shadowRoot!.querySelector('.pane')!).pointerEvents}`); });",
  },
);
