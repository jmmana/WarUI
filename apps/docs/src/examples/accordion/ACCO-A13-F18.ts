import { translateLegacyAccordionOptions } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

const inputs: Record<string, string> = {
  valid:
    '{"allowMultiple":true,"openIndex":[0],"items":[{"id":"a","title":"Shipping","body":"Ships in 2 days"},{"id":"b","title":"Returns","body":"30 days"}],"heightStyle":"content"}',
  malformed: '{"items":"nope"',
  'bad items': '{"items":"nope"}',
};

export default accordionExample({
  id: 'ACCO-A13-F18',
  title: 'Migration assistant: legacy options translator',
  expected:
    'Valid input produces the translated config and a live preview. Unmapped options are listed and malformed input shows an error instead of output.',
  controls: [
    choice('input', 'input', 'valid', Object.keys(inputs)),
    check('unmappedOnly', 'show unmapped options only', false),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(inputs[String(values.input)]!);
    } catch {
      log('error: input is not valid JSON');
      return;
    }
    const t = translateLegacyAccordionOptions(parsed);
    if (t.errors.length) {
      log(`error: ${t.errors.join('; ')}`);
      return;
    }
    if (t.config.items) accordion.items = t.config.items;
    if (t.config.expandMode) accordion.expandMode = t.config.expandMode;
    if (t.config.defaultValue) accordion.defaultValue = t.config.defaultValue as string;
    log(
      values.unmappedOnly
        ? `unmapped: ${t.unmapped.join(', ') || 'none'}`
        : `${JSON.stringify({ ...t.config, items: undefined })}\nunmapped: ${t.unmapped.join(', ') || 'none'}`,
    );
  },
});
