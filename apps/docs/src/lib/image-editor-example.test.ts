import { expect, it } from 'vitest';
import {
  drawImageEditorSample,
  imageEditorSources,
  renderImageEditor,
} from './image-editor-example.js';

it('renders an editor with the sample picture', async () => {
  const target = document.createElement('div');
  document.body.append(target);
  const editor = await renderImageEditor(target, { tool: 'crop' });
  expect(editor.tool).toBe('crop');
  expect(target.querySelector('war-image-editor')).toBe(editor);
  expect(typeof drawImageEditorSample(document)).toBe('string');
  expect(imageEditorSources(' tool="crop"').html).toContain('tool="crop"');
  target.remove();
});
