import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const EDITORS = ['default', 'slider', 'spinner', 'text', 'combo'];

const control = (name: string, fallback: string) => ({
  name,
  label: `Editor of ${name}`,
  type: 'select' as const,
  default: fallback,
  options: EDITORS.map((value) => ({ value, label: value })),
});

const example: Example = {
  featureId: 'PROP-A02-F02',
  title: 'Editor per descriptor',
  description:
    'descriptor.editor asks for a built-in or registered editor, apart from the type of the value.',
  expectedBehavior:
    'Only the changed row swaps its editor and keeps its value. The log says which editor won and why; an editor that does not suit the type is refused.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    control('opacity', 'slider'),
    control('fontFamily', 'combo'),
    control('padding', 'default'),
  ],
  sources: propertyGridSources(
    "grid.descriptors = {\n  opacity: { editor: 'slider', min: 0, max: 1, step: 0.05 },\n  fontFamily: { editor: 'combo', editorOptions: { suggestions: ['Serif', 'Sans'] } },\n};\ngrid.registerEditor('stars', ({ value }) => '*'.repeat(value), ['number']);",
  ),
  async render(target, values) {
    const editor = (name: string) =>
      values[name] === 'default' ? {} : { editor: String(values[name]) };
    const log: string[] = [];
    let show = (text: string) => void log.push(text);
    await renderPropertyGrid(
      target,
      {
        descriptors: {
          opacity: { ...editor('opacity'), min: 0, max: 1, step: 0.05 },
          fontFamily: {
            ...editor('fontFamily'),
            editorOptions: { suggestions: ['Serif', 'Sans', 'Monospace'] },
          },
          padding: editor('padding'),
        },
        value: { opacity: 0.8, fontFamily: 'Sans', padding: 8 },
      },
      {
        'war-editor-resolved': (event) => {
          const { key, editorName, source } = (event as CustomEvent).detail;
          show(`${key}: ${editorName} (${source})`);
        },
      },
    );
    show = addPanel(target, 'Resolved editors', true);
    log.forEach(show);
  },
};

export default example;
