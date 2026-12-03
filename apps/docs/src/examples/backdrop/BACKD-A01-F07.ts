import {
  backdrop,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A01-F07',
    title: 'Multiple stacked backdrops',
    description:
      'Several backdrops can be open at once. In shared mode only the top-most one dims; in accumulate mode every layer dims and the intensities add up.',
    expectedBehavior:
      'Each Open adds a backdrop above the previous one; closing in any order keeps the remaining stack consistent.',
    controls: [
      choice('stack', 'Stack mode', 'shared', ['shared', 'accumulate']),
    ],
    render(target, { stack }) {
      const doc = target.ownerDocument;
      const stage = doc.createElement('div');
      stage.style.cssText =
        'position:relative;min-height:12rem;padding:1rem;border:1px solid currentColor;overflow:hidden';
      const open = doc.createElement('button');
      open.textContent = 'Open another';
      const close = doc.createElement('button');
      close.textContent = 'Close oldest';
      for (const b of [open, close])
        b.style.cssText = 'position:relative;z-index:2000';
      const status = doc.createElement('output');
      status.setAttribute('role', 'status');
      status.style.cssText = 'position:relative;z-index:2000;display:block';
      const layers: ReturnType<typeof backdrop>[] = [];
      const report = () => {
        status.textContent = `${layers.length} backdrop(s) open.`;
      };
      open.addEventListener('click', () => {
        const element = backdrop(doc, '', [
          ['opacity', '0.25'],
          ['stack', String(stack)],
        ]) as HTMLElement &
          Record<string, unknown> & { show(): Promise<boolean> };
        element.container = stage;
        stage.append(element);
        layers.push(element as never);
        void element.show();
        report();
      });
      close.addEventListener('click', () => {
        const oldest = layers.shift() as unknown as HTMLElement & {
          hide(): Promise<boolean>;
        };
        if (!oldest) return;
        void oldest.hide().then(() => oldest.remove());
        report();
      });
      stage.append(open, close, status);
      target.append(stage);
      report();
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['stack', 'shared'],
    ]),
);
