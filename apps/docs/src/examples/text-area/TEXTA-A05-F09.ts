import {
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A05-F09',
    title: 'Translation and rewrite hooks',
    description:
      'Invokes a host-supplied transform function with a live preview and one-step undo without making built-in network calls.',
    expectedBehavior:
      'Clicking a transform button shows a preview panel; Apply replaces the text and Undo reverts it.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Customer message'],
        ['value', 'Hello team, your shipment arrives tomorrow morning.'],
      ]) as HTMLElement & {
        transformActions: { id: string; label: string; targetLanguage?: string }[];
        transform?: (req: {
          text: string;
          action?: string;
        }) => Promise<{ text: string; language?: string }>;
      };
      el.transformActions = [
        { id: 'translate-es', label: 'Translate (ES)', targetLanguage: 'es' },
        { id: 'concise', label: 'Make concise' },
      ];
      el.transform = async ({ text, action }) => {
        if (action === 'translate-es') {
          return {
            text: 'Hola equipo, su envío llega mañana por la mañana.',
            language: 'es',
          };
        }
        return { text: text.replace('Hello team, ', 'Update: ') };
      };
      const status = readout(doc, 'Use toolbar actions to preview a rewrite.');
      el.addEventListener('war-text-area-transform', (e) => {
        const d = (e as CustomEvent<{ applied: boolean }>).detail;
        if (d.applied) status.textContent = 'Transform applied (Ctrl/Cmd+Z to undo).';
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Customer message'],
      ['value', 'Hello team, your shipment arrives tomorrow morning.'],
    ]),
);
