import {
  blurInput,
  check,
  pickerExample,
  select,
  typeInto,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F11',
  title: 'Free-text input mode',
  description:
    'Any text can be typed; on commit a valid parse is reformatted to the display format.',
  expectedBehavior:
    'A valid parse reformats to the display pattern; invalid text emits war-parse-error and follows the invalid-entry policy. With lenient parsing off (strictFormat) only text in the pattern is accepted.',
  controls: [
    select('inputMode', 'inputMode', 'freeText', ['freeText', 'segments']),
    check('strictFormat', 'strict (not lenient)', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'inputMode',
      type: "'freeText'",
      description: 'Plain text entry.',
    },
    {
      kind: 'Property',
      name: 'strictFormat',
      type: 'boolean',
      description: 'Reject text outside the pattern.',
    },
    {
      kind: 'Event',
      name: 'war-parse-error',
      type: '{ text, reason }',
      description: 'Text could not be parsed.',
    },
  ],
  attributes: [
    ['input-mode', 'freeText'],
    ['format', 'MM/dd/yyyy HH:mm'],
  ],
  props: (v) => ({
    mode: 'datetime',
    valueType: 'date',
    inputMode: v.inputMode,
    format: 'MM/dd/yyyy HH:mm',
    strictFormat: v.strictFormat,
  }),
  setup(h, v) {
    h.button('Type 03/14/2025 9:30 → ISO text 2025-03-14 09:30', () => {
      typeInto(h.el, '2025-03-14 09:30');
      blurInput(h.el);
    });
    h.button('Type nonsense', () => {
      typeInto(h.el, 'soon');
      blurInput(h.el);
    });
  },
});
