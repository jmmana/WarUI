import {
  choice,
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F03',
    title: 'Focus management',
    description:
      'Forwards focus() to the native button with a clear :focus-visible ring and restores focus cleanly when feedback or prompts close.',
    expectedBehavior:
      'Run an action or tab through the button: the focus tracker shows where focus lands after each step with no keyboard trap.',
    controls: [
      choice('action', 'Action', 'focus', [
        'focus',
        'copy',
        'soft-disable',
        'reset',
      ]),
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const button = plainButton(target, 'Copy token', [
        ['value', 'tok_live_987'],
      ]) as HTMLElement & {
        softDisabled: boolean;
        copy: () => Promise<unknown>;
        reset: () => void;
        focus: () => void;
      };
      const trigger = doc.createElement('button');
      trigger.type = 'button';
      trigger.textContent = `Run: ${String(state.action)}`;
      trigger.style.marginInlineStart = '0.5rem';
      const tracker = stage(
        target,
        'output',
        'Focus: none',
        'display:block;margin-top:0.5rem',
      );
      target.append(trigger, tracker);

      const updateTracker = () => {
        const inner = button.shadowRoot?.activeElement?.getAttribute('part');
        const active = doc.activeElement;
        tracker.textContent = inner
          ? `Focus inside button: [part=${inner}]`
          : `Focus on document: ${active?.tagName.toLowerCase() ?? 'body'}`;
      };

      button.addEventListener('focusin', updateTracker);
      button.addEventListener('focusout', () => setTimeout(updateTracker, 0));

      trigger.addEventListener('click', () => {
        const action = String(state.action);
        if (action === 'focus') button.focus();
        else if (action === 'copy') void button.copy().then(updateTracker);
        else if (action === 'soft-disable') {
          button.softDisabled = true;
          button.focus();
        } else {
          button.softDisabled = false;
          button.reset();
          button.focus();
        }
        updateTracker();
      });
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy token', [['value', 'tok_live_987']]),
);
