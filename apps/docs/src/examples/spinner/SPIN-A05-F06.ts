import {
  action,
  check,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F06',
    title: 'Overlay inert and focus isolation',
    description:
      'Marks covered sibling controls `inert` while `blockInteraction="true"` and loading is active, then removes `inert` cleanly and restores focus on completion.',
    expectedBehavior:
      'When `blockInteraction` is enabled, the underlying form input and submit button become `inert` until loading finishes.',
    controls: [check('blockInteraction', 'Block interaction', true)],
    render(target, { blockInteraction }) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      form.style.display = 'flex';
      form.style.flexDirection = 'column';
      form.style.gap = 'var(--war-space-sm)';
      form.addEventListener('submit', (event) => event.preventDefault());

      const input = doc.createElement('input');
      input.placeholder = 'Cardholder name';
      input.setAttribute('aria-label', 'Cardholder name');

      const submit = doc.createElement('button');
      submit.type = 'submit';
      submit.textContent = 'Pay now';
      form.append(input, submit);

      const el = liveSpinner(doc, [
        ['overlay', true],
        ['loading', true],
        ['label', 'Processing payment'],
        ['block-interaction', blockInteraction === true ? 'true' : 'false'],
      ]);
      const status = paragraph(doc, '');
      status.style.fontSize = 'var(--war-font-size-xs)';
      const syncStatus = (): void => {
        void el.updateComplete.then(() => {
          status.textContent = `Form input inert: ${input.hasAttribute('inert')}`;
        });
      };
      syncStatus();

      const toggle = action(doc, 'Toggle Loading Overlay', () => {
        el.loading = !el.loading;
        syncStatus();
      });

      const wrapper = doc.createElement('div');
      wrapper.style.display = 'flex';
      wrapper.style.flexDirection = 'column';
      wrapper.style.gap = 'var(--war-space-sm)';
      wrapper.append(panel(doc, form, el), toggle, status);
      target.append(wrapper);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['overlay', true],
      ['loading', true],
      ['block-interaction', 'true'],
      ['label', 'Processing payment'],
    ]),
);
