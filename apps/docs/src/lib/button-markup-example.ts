import { buttonExample, check } from './button-example.js';
import type { Framework } from './examples.js';

export interface ButtonMarkupDemo {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  /** Live markup built around real `war-button` elements. */
  markup: string;
  /** Wires properties and handlers that markup cannot express. */
  setup?: (stage: HTMLElement, log: (message: string) => void) => void;
}

function markupSource(frame: Framework, markup: string): string {
  if (frame === 'html') return markup;
  return markup.replace(
    /(<\/?)(war-[a-z-]+)/g,
    (_, open: string, tag: string) =>
      frame === 'angular'
        ? `${open}${tag}-angular`
        : `${open}${tag.replace(/(^|-)([a-z])/g, (_m, _d, c: string) => c.toUpperCase())}`,
  );
}

/** A live composition of `war-button` with an event log. */
export function buttonMarkup(demo: ButtonMarkupDemo) {
  return buttonExample(
    {
      featureId: demo.featureId,
      title: demo.title,
      description: demo.description,
      expectedBehavior: demo.expectedBehavior,
      controls: [check('rtl', 'Right to left', false)],
      render(target, { rtl }) {
        const doc = target.ownerDocument;
        const stage = doc.createElement('div');
        stage.dir = rtl ? 'rtl' : 'ltr';
        stage.style.position = 'relative';
        stage.style.padding = 'var(--war-space-md)';
        stage.innerHTML = demo.markup;
        const output = doc.createElement('output');
        output.style.display = 'block';
        output.style.marginBlockStart = 'var(--war-space-sm)';
        stage.append(output);
        target.append(stage);
        demo.setup?.(stage, (message) => {
          output.textContent = message;
        });
      },
    },
    (frame) => markupSource(frame, demo.markup),
  );
}
