import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A07-F06',
    title: 'Item-level semantics',
    description:
      'Exposes each line with its own name, value, position (`aria-posinset`), size (`aria-setsize`), level, and validation state.',
    expectedBehavior:
      'Selecting an item inspects its semantic name, value, position, level, and state immediately.',
    controls: [choice('line', 'Item', '1', ['1', '2', '3'])],
    render(target, { line }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '# Overview\n  Detail line\nLine exceeding length', [
        ['label', 'Structured notes'],
        ['line-numbers', true],
        ['max-line-length', 16],
      ]) as HTMLElement & {
        getLineItems?: () => readonly {
          lineNumber: number;
          name: string;
          value: string;
          position: number;
          setSize: number;
          level: number;
          state: string;
        }[];
        selectLine?: (n: number) => boolean;
      };
      const inspector = readout(doc);
      const inspect = () => {
        const items = el.getLineItems?.() ?? [];
        const targetItem = items[Number(line) - 1] ?? items[0];
        if (!targetItem) {
          inspector.textContent = 'No line items.';
          return;
        }
        inspector.textContent = `${targetItem.name} (${targetItem.position}/${targetItem.setSize}, level ${targetItem.level}, state=${targetItem.state}): "${targetItem.value}"`;
      };
      el.addEventListener('war-text-area-input', inspect);
      queueMicrotask(() => {
        el.selectLine?.(Number(line));
        inspect();
      });
      target.append(stack(doc, el, inspector));
    },
  },
  (frame) =>
    textAreaSource(frame, '# Overview\n  Detail line\nLine exceeding length', [
      ['label', 'Structured notes'],
      ['line-numbers', true],
      ['max-line-length', 16],
    ]),
);
