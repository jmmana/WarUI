import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

const types: Record<string, string> = {
  'item-expand':
    '{ value: string; index: number; expanded: boolean; source: WarAccordionSource }',
  'item-reorder':
    '{ itemId: string; fromIndex: number; toIndex: number; order: string[]; source: "pointer" | "keyboard" | "api" }',
  'selection-change':
    '{ selectedIds: string[]; added: string[]; removed: string[] }',
  'filter-change': '{ ids: string[]; total: number; source: string }',
  error: '{ code: string; value?: string; message: string }',
};

export default accordionExample({
  id: 'ACCO-A10-F18',
  title: 'TypeScript typed event map',
  expected:
    'Selecting an event displays its inferred payload type. The error example shows the diagnostic for an unknown event name or a wrong detail field.',
  controls: [
    choice('event', 'Event name', 'item-expand', Object.keys(types)),
    check('error', 'Show compile-error example'),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = [
      { value: 'a', header: 'Typed events', content: 'Hover the readout.' },
    ];
    const name = String(values.event);
    const code = values.error
      ? `accordion.on('${name}x', (e) => e.detail);\n// Error TS2769: Argument of type '"${name}x"' is not assignable to parameter of type WarAccordionEventName.`
      : `accordion.on('${name}', (e) => e.detail);\n// e: WarAccordionEvent<${types[name]}>`;
    log(code);
    accordion.on(name as 'item-expand', (event) =>
      log(JSON.stringify(event.detail)),
    );
  },
});
