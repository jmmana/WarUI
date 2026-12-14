import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F10',
  title: 'Part attributes and ::part styling',
  expected:
    'Every subpart has a part name and data-war-part; CSS typed below applies live through ::part().',
  controls: [
    choice('part', 'part', 'area-handle', [
      'panel',
      'area',
      'area-handle',
      'hue-track',
      'hue-thumb',
      'alpha-track',
      'preview',
    ]),
    textControl('css', 'custom CSS body', 'outline: 2px dashed;'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    const doc = e.ownerDocument;
    let sheet = doc.head.querySelector<HTMLStyleElement>(
      'style[data-part-demo]',
    );
    if (!sheet) {
      sheet = doc.createElement('style');
      sheet.setAttribute('data-part-demo', '');
      doc.head.append(sheet);
    }
    sheet.textContent = `war-color-picker::part(${String(v.part)}) { ${String(v.css)} }`;
    log(sheet.textContent);
  },
});
