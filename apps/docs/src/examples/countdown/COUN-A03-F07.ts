import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

type Counter = HTMLElement & {
  start(): void;
  pause(): void;
  reset(): void;
  setTarget(value: string | number | Date | undefined): void;
  getRemaining(): number;
  calendarLink(kind?: 'google' | 'ics'): string | undefined;
};

export default countdownExample(
  {
    featureId: 'COUN-A03-F07',
    title: 'Add to calendar link',
    description:
      'calendarLink() builds a Google Calendar URL or an .ics data URL for the target; calendar-title, calendar-details and calendar-duration are data.',
    expectedBehavior: 'Both links open the event with the given title.',
    controls: [
      {
        name: 'calendar-title',
        label: 'Title',
        type: 'text',
        default: 'Product launch',
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      const say = (text: string): void => {
        log.textContent = text;
      };
      const button = (text: string, run: () => void): HTMLButtonElement => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', run);
        return b;
      };
      void button;
      const el = countdown(doc, '', [
        ['target', new Date(Date.now() + 86_400_000).toISOString()],
        ['calendar-title', String(v['calendar-title'])],
        ['calendar-details', 'Join the live stream'],
        ['calendar-duration', '1h'],
      ]) as Counter;
      const links = doc.createElement('p');
      for (const kind of ['google', 'ics'] as const) {
        const a = doc.createElement('a');
        a.textContent = kind === 'google' ? 'Google Calendar' : 'Download .ics';
        a.style.marginInlineEnd = '1rem';
        a.target = '_blank';
        a.rel = 'noopener';
        a.href = el.calendarLink(kind) ?? '#';
        if (kind === 'ics') a.download = 'event.ics';
        links.append(a);
      }
      target.append(el, links);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['target', '2026-12-31T20:00:00Z'],
      ['calendar-title', 'Product launch'],
    ]),
);
