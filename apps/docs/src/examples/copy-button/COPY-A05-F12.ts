import {
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F12',
    title: 'Descriptions of change over time',
    description:
      'Summarises what changed since the previous snapshot on demand via describeChanges() and announces the summary politely.',
    expectedBehavior:
      'Click Update and summarise: a concise summary of value, status and count changes appears and is spoken.',
    controls: [toggle('update', 'Update content', true)],
    render(target, state) {
      const doc = target.ownerDocument;
      let step = 0;
      const button = plainButton(target, 'Copy release tag', [
        ['value', 'v1.0.0'],
        ['show-count', true],
      ]) as HTMLElement & {
        value: string;
        copy: () => Promise<unknown>;
        describeChanges: () => string;
      };
      const updateBtn = doc.createElement('button');
      updateBtn.type = 'button';
      updateBtn.textContent = 'Update and summarise';
      updateBtn.style.marginInlineStart = '0.5rem';
      const summary = stage(
        target,
        'output',
        'Click "Update and summarise" to inspect changes.',
        'display:block;margin-top:0.5rem',
      );
      target.append(updateBtn, summary);

      updateBtn.addEventListener('click', () => {
        step += 1;
        if (state.update === true) {
          button.value = `v1.${step}.0-release`;
        }
        void button.copy().then(() => {
          summary.textContent = button.describeChanges();
        });
      });
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy release tag', [
      ['value', 'v1.0.0'],
      ['show-count', true],
    ]),
);
