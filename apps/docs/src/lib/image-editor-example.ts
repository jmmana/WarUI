import type { WarImageEditor } from '@warlockcode/warui';
import type { Example } from './examples.js';

/** A picture drawn in code; empty where there is no canvas to draw on. */
export function drawImageEditorSample(document: Document): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const context = canvas.getContext('2d');
  if (!context) return '';
  const sky = context.createLinearGradient(0, 0, 1200, 800);
  sky.addColorStop(0, '#1e3a8a');
  sky.addColorStop(0.55, '#0ea5e9');
  sky.addColorStop(1, '#fde68a');
  context.fillStyle = sky;
  context.fillRect(0, 0, 1200, 800);
  context.fillStyle = '#fbbf24';
  context.beginPath();
  context.arc(900, 220, 100, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#14532d';
  context.beginPath();
  context.moveTo(0, 800);
  context.lineTo(420, 360);
  context.lineTo(840, 800);
  context.fill();
  context.fillStyle = '#ffffff';
  context.fillRect(80, 80, 460, 110);
  context.fillStyle = '#b91c1c';
  context.font = 'bold 44px sans-serif';
  context.fillText('Card 4000 0000 0000', 104, 150);
  return canvas.toDataURL('image/png');
}

/** The same markup for every framework, with its own tag. */
export function imageEditorSources(
  attributes = '',
  script = '',
): Example['sources'] {
  const all = ` src="photo.jpg"${attributes}`;
  return {
    html: `<war-image-editor${all}></war-image-editor>${
      script
        ? `\n<script type="module">\n  const editor = document.querySelector('war-image-editor');\n  ${script}\n</script>`
        : ''
    }`,
    react: `<WarImageEditor${all} />`,
    angular: `<war-image-editor-angular${all}></war-image-editor-angular>`,
    vue: `<WarImageEditor${all} />`,
    blazor: `<WarImageEditor Src="photo.jpg" />`,
  };
}

/** Puts an editor with the sample picture, and a line for what happens. */
export async function renderImageEditor(
  target: HTMLElement,
  properties: Partial<WarImageEditor>,
  describe?: (editor: WarImageEditor, say: (text: string) => void) => void,
): Promise<WarImageEditor> {
  await import('@warlockcode/warui/components/image-editor/war-image-editor');
  const document = target.ownerDocument;
  const editor = document.createElement('war-image-editor');
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  Object.assign(editor, {
    src: drawImageEditorSample(document),
    ...properties,
  });
  describe?.(editor, (text) => (output.textContent = text));
  target.replaceChildren(editor, output);
  await editor.updateComplete;
  return editor;
}
