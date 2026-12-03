import {
  divider,
  dividerExample,
  dividerSource,
  readout,
  stage,
  text,
} from '../../lib/divider-example.js';

interface KeyedDivider extends HTMLElement {
  keymapHelp: string;
}

export default dividerExample(
  {
    featureId: 'DIVI-A05-F02',
    title: 'Keyboard map',
    description:
      'Enter and Space operate the toggle and the action, Escape dismisses details and Tab is never trapped. The list is published as help text.',
    expectedBehavior:
      'Focus the toggle and press Enter or Space: each key is logged with its action and the panel lists every key.',
    api: [
      {
        kind: 'property',
        name: 'keymap / keymapHelp',
        description:
          'Keys that apply to the rendered controls, as data and as text.',
      },
      {
        kind: 'event',
        name: 'war-divider-key',
        type: '{ key: string; action: string }',
        description: 'A documented key was pressed; held keys are ignored.',
      },
    ],
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Focus the toggle, then press a key'],
        ['collapsible', true],
        ['action', 'Go'],
      ]) as KeyedDivider;
      const log = readout(doc, 'Key log', ['(press a key)']);
      const lines: string[] = [];
      el.addEventListener('war-divider-key', (event) => {
        const { key, action } = (
          event as CustomEvent<{ key: string; action: string }>
        ).detail;
        lines.push(`${key} -> ${action}`);
        log.textContent = ['Key log:', ...lines.slice(-6)].join('\n');
      });
      const panel = readout(doc, 'Key map', []);
      queueMicrotask(() => {
        panel.textContent = `Key map:\n${el.keymapHelp}`;
      });
      target.append(
        stage(
          doc,
          'column',
          text(doc, 'Above'),
          el,
          text(doc, 'Below'),
          log,
          panel,
        ),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Section'],
      ['collapsible', true],
      ['action', 'Go'],
    ]),
);
