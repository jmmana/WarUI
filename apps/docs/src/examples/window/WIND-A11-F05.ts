import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F05',
  title: 'Many instances',
  description:
    'Windows that were never opened create no chrome, and styles are shared.',
  expected: 'Create 300 closed windows and read the cost.',
  windows: [{ open: false }],
  setup: ({ stage, button, log }) => {
    button('Create 300', async () => {
      const holder = stage.ownerDocument.createElement('div');
      stage.append(holder);
      const start = performance.now();
      for (let i = 0; i < 300; i++)
        holder.append(stage.ownerDocument.createElement('war-window'));
      const last =
        holder.lastElementChild as HTMLElementTagNameMap['war-window'];
      await last.updateComplete;
      log(
        `300 windows in ${(performance.now() - start).toFixed(0)} ms, chrome elements in the last: ${last.shadowRoot?.querySelectorAll('header').length}`,
      );
      holder.remove();
    });
  },
});
