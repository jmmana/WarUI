import {
  actions,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A07-F03',
    title: 'Focus management',
    description:
      'Keeps focus predictable with visible focus rings, no keyboard traps, and automatic focus recovery when popups close or elements are removed.',
    expectedBehavior:
      'Activating focus or popup actions updates the tracker and returns focus safely to the textarea.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Focus tracking sample', [
        ['label', 'Focus managed field'],
        ['find-enabled', true],
        ['emoji-picker', true],
      ]) as HTMLElement & {
        openFind?: (focusInput?: boolean) => void;
        closeFind?: () => void;
      };
      const status = readout(doc, 'Use an action below to track where focus lands.');
      const updateTracker = (label: string) => {
        const active = el.shadowRoot?.activeElement;
        const part = active?.getAttribute('part') ?? active?.tagName ?? 'outside';
        status.textContent = `${label} -> active element: ${part}`;
      };
      el.addEventListener('war-text-area-focus', () => updateTracker('Focused'));
      const bar = actions(doc, [
        {
          label: 'Focus textarea',
          onClick: () => {
            el.focus();
            updateTracker('focus()');
          },
        },
        {
          label: 'Open find',
          onClick: () => {
            el.openFind?.(true);
            setTimeout(() => updateTracker('openFind()'), 20);
          },
        },
        {
          label: 'Close find',
          onClick: () => {
            el.closeFind?.();
            setTimeout(() => updateTracker('closeFind()'), 20);
          },
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Focus tracking sample', [
      ['label', 'Focus managed field'],
      ['find-enabled', true],
      ['emoji-picker', true],
    ]),
);
