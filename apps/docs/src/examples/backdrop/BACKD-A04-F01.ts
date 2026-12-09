import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F01',
    title: 'Use with modal dialogs',
    description:
      'modal adds Escape dismissal and focus handoff; a dialog registers with registerDialog() or the war-backdrop-register event and may veto dismissal through war-dialog-dismiss.',
    expectedBehavior:
      'Click the dim layer: the dialog can refuse the dismissal.',
    controls: [check('veto', 'Dialog vetoes dismissal', false)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['modal', true],
        ['dismiss-on-click', true],
      ]);
      const card = doc.createElement('div');
      card.textContent = 'Dialog content';
      card.style.cssText =
        'background:var(--war-color-surface);color:var(--war-color-on-surface);padding:1rem';
      demo.backdrop.append(card);
      const reg = demo.backdrop as unknown as {
        registerDialog(el: HTMLElement): () => void;
      };
      reg.registerDialog(card);
      card.addEventListener('war-dialog-dismiss', (e) => {
        if (v.veto) {
          e.preventDefault();
          demo.status.textContent = 'Dialog refused to close';
        }
      });
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['modal', true],
      ['dismiss-on-click', true],
    ]),
);
