import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F27',
  'Live-region announcements for keyboard actions',
  'Choose, reorder or remove values; each action is announced through the status live region.',
  {
    attributes: [
      ['label', 'Tools'],
      ['multiple', true],
      ['reorderable-values', true],
    ],
    options: ['Hammer', 'Saw', 'Drill', 'Level'],
    props: { value: ['Hammer', 'Saw', 'Drill'] },
    setup(el, target) {
      const transcript = target.ownerDocument.createElement('output');
      transcript.dataset.role = 'transcript';
      transcript.style.display = 'block';
      transcript.style.whiteSpace = 'pre-line';
      target.append(transcript);
      const read = () => {
        const text = el.shadowRoot?.querySelector('.announce')?.textContent;
        if (!text) return;
        const lines = transcript.textContent.split('\n').filter(Boolean);
        if (lines[0] !== text)
          transcript.textContent = [text, ...lines].slice(0, 5).join('\n');
      };
      const timer = setInterval(read, 150);
      el.addEventListener('war-change', () => setTimeout(read, 50));
      el.addEventListener('disconnect', () => clearInterval(timer));
    },
    actions: {
      'Move first value to the end': (el) =>
        (
          el as unknown as { reorderValues(a: number, b: number): void }
        ).reorderValues(0, 2),
    },
  },
);
