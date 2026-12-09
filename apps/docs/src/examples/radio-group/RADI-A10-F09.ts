import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A10-F09', {
  title: 'Data adapters',
  text: 'Adapters turn records into options and values back into records.',
  async setup({ element, show }) {
    const { createRadioGroupAdapter } = await import('@warlockcode/warui');
    const adapter = createRadioGroupAdapter<{ id: number; name: string }>(
      (record) => String(record.id),
      (record) => record.name,
    );
    element.options = adapter.fromModel([
      { id: 1, name: 'Ada' },
      { id: 2, name: 'Alan' },
    ]);
    element.addEventListener('war-change', () => {
      show(adapter.toModel(element.value));
    });
  },
});
