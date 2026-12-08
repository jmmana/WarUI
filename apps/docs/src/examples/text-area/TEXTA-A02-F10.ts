import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

const TAKEN_TITLES = new Set(['roadmap', 'welcome', 'changelog']);

export default textAreaExample(
  {
    featureId: 'TEXTA-A02-F10',
    title: 'Async validation',
    description:
      'Runs debounced server-side checks with a busy indicator, aborting outdated requests and combining results with local rules.',
    expectedBehavior:
      'Typing shows a busy marker while checking uniqueness; reserved titles like "roadmap" or "welcome" fail validation.',
    controls: [
      choice('delay', 'Server delay (ms)', '350', ['150', '350', '700']),
    ],
    render(target, { delay }) {
      const doc = target.ownerDocument;
      const latency = Number(delay);
      const el = textArea(doc, '', [
        ['label', 'Document title'],
        ['min-length', '3'],
        ['debounce', '200'],
        ['hint', 'Try typing "roadmap" or "welcome" to trigger a duplicate error.'],
      ]) as HTMLElement & {
        asyncValidator: (
          value: string,
          signal: AbortSignal,
        ) => Promise<{ valid: boolean; message?: string }>;
      };
      const status = readout(doc, 'Type a title to run async uniqueness check.');

      el.asyncValidator = (value, signal) =>
        new Promise((resolve) => {
          const timer = setTimeout(() => {
            if (signal.aborted) return;
            const normalized = value.trim().toLowerCase();
            if (TAKEN_TITLES.has(normalized)) {
              status.textContent = `Server: "${value.trim()}" is already taken.`;
              resolve({ valid: false, message: 'This title already exists' });
            } else {
              status.textContent = `Server: "${value.trim()}" is available.`;
              resolve({ valid: true });
            }
          }, latency);
          signal.addEventListener('abort', () => clearTimeout(timer), {
            once: true,
          });
        });

      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Document title'],
      ['min-length', '3'],
      ['debounce', '200'],
      ['hint', 'Checks uniqueness asynchronously with request cancellation.'],
    ]),
);
