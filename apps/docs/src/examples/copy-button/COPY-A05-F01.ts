import {
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F01',
    title: 'Role and accessible name',
    description:
      'Computes a clear button name from visible text, label or aria-labelledby and links a summary description.',
    expectedBehavior:
      'Toggle label on or off: the readout displays the button role, computed accessible name, aria-describedby and description text.',
    controls: [toggle('labelled', 'Label on', true)],
    render(target, state) {
      const doc = target.ownerDocument;
      const labelled = state.labelled === true;
      const attrs: [string, string | true][] = [
        ['value', 'WARUI-2026-KEY'],
        ['text-alternative', 'assistive'],
      ];
      if (labelled) attrs.push(['label', 'Copy API key']);
      else attrs.push(['icon-only', true]);
      const button = plainButton(
        target,
        labelled ? 'Copy API key' : '',
        attrs,
      ) as HTMLElement & {
        accessibleName?: string;
        describe?: () => string;
        updateComplete: Promise<boolean>;
      };
      const readout = stage(target, 'output', '', 'display:block;margin-top:0.5rem');
      readout.setAttribute('role', 'status');
      const refresh = () => {
        const base = button.shadowRoot?.querySelector('[part=base]');
        readout.textContent = `Role: button | Name: ${button.accessibleName ?? ''} | aria-describedby: ${base?.getAttribute('aria-describedby') ?? 'none'} | Description: ${button.describe?.() ?? ''}`;
      };
      void button.updateComplete.then(refresh);
      button.addEventListener('war-copy-state-change', refresh);
      doc.createComment('a05-f01');
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy API key', [
      ['value', 'WARUI-2026-KEY'],
      ['label', 'Copy API key'],
      ['text-alternative', 'assistive'],
    ]),
);
