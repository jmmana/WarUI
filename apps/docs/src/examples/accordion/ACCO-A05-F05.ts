import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F05',
  title: 'Keep-alive caching with state preservation',
  expected:
    'With lazy mount the panel is kept, so typed input survives closing and reopening.',
  controls: [],
  markup: () =>
    `<war-accordion-item value="form" header="Form" mount="lazy" default-open><input slot="panel" aria-label="Note" placeholder="Type, close, reopen" /></war-accordion-item>${item('other', 'Other')}`,
});
