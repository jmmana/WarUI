import {
  choice,
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F04',
    title: 'Screen-reader announcements',
    description:
      'Announces copy results and updates through a single polite live region, grouping rapid bursts and supporting configurable verbosity.',
    expectedBehavior:
      'Choose a verbosity level and copy or trigger a burst: messages appear in the announcement log and bursts merge into one message.',
    controls: [
      choice('verbosity', 'Verbosity', 'brief', ['off', 'brief', 'verbose']),
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const button = plainButton(target, 'Copy command', [
        ['value', 'npm run build'],
        ['announce-level', String(state.verbosity)],
      ]) as HTMLElement & {
        announce: (message: string, key?: string) => void;
      };
      const burst = doc.createElement('button');
      burst.type = 'button';
      burst.textContent = 'Trigger burst';
      burst.style.marginInlineStart = '0.5rem';
      const log = stage(
        target,
        'output',
        'Announcements will appear here.',
        'display:block;margin-top:0.5rem',
      );
      target.append(burst, log);

      button.addEventListener('war-copy-button-announce', (event) => {
        const { message } = (event as CustomEvent<{ message: string }>).detail;
        log.textContent = `Announced (${String(state.verbosity)}): ${message}`;
      });

      burst.addEventListener('click', () => {
        button.announce('Step 1 queued', 'step');
        button.announce('Step 2 ready', 'step');
        button.announce('2 items prepared', 'count');
        if (state.verbosity === 'off') {
          log.textContent = 'Muted: no announcement emitted.';
        }
      });
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy command', [
      ['value', 'npm run build'],
      ['announce-level', 'brief'],
    ]),
);
