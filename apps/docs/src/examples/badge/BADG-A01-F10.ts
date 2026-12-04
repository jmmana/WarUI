import {
  badge,
  badgeExample,
  badgeSource,
  host,
  range,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F10',
    title: 'Value from a promise or stream',
    description:
      'The value property accepts a promise, an async iterable or an observable. The badge shows a loading state until the first value and a fallback on error.',
    expectedBehavior:
      'A slow source shows an ellipsis and aria-busy; the value replaces it on arrival; a delay of 0 ms fails and shows the fallback; replacing the source cancels the old one.',
    controls: [range('delay', 'Delay (ms; 0 fails)', 1500, 0, 5000)],
    render(target, { delay }) {
      const doc = target.ownerDocument;
      const element = badge(doc, '', [
        ['label', 'messages'],
        ['fallback', '!'],
      ]) as HTMLElement & { value: unknown };
      const wait = Number(delay);
      element.value = new Promise<number>((resolve, reject) =>
        setTimeout(
          () => (wait > 0 ? resolve(42) : reject(new Error('No data'))),
          wait,
        ),
      );
      target.append(host(doc, element));
    },
  },
  (frame) =>
    frame === 'html'
      ? `<war-badge id="inbox"></war-badge>\n<script>\n  document.getElementById('inbox').value = fetchCount(); // Promise<number>\n</script>`
      : badgeSource(frame, '', [['label', 'messages']]),
);
