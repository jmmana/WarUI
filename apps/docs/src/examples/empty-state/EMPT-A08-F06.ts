import { check } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/empty-state-framework-example.js';

export default frameworkExample(
  {
    featureId: 'EMPT-A08-F06',
    title: 'Forms and external state',
    description:
      'Keep editable values and validation in the host form and derive the empty state from its current filter.',
    expectedBehavior:
      'Editing sets dirty state. Clearing filters through the component resets the host field and its dirty state.',
    controls: [check('external', 'Simulate an external filter update')],
    async render(target, { external }) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const label = doc.createElement('label');
      label.textContent = 'Search query ';
      const field = doc.createElement('input');
      field.type = 'search';
      field.name = 'query';
      field.value = external ? 'External filter' : '';
      label.append(field);
      const reset = doc.createElement('button');
      reset.type = 'reset';
      reset.textContent = 'Reset form';
      form.append(label, reset);
      target.append(form);
      // Listeners are attached before the async upgrade so an early edit is not lost.
      const output = panel(target, 'Dirty state');
      let view: Awaited<ReturnType<typeof native>> | undefined;
      function sync(dirty: boolean) {
        if (view) view.query = field.value;
        output.value = dirty ? 'Dirty' : 'Clean';
      }
      form.addEventListener('input', () => sync(true));
      form.addEventListener('reset', () => queueMicrotask(() => sync(false)));
      sync(false);
      view = await native(target);
      view.type = 'no-results';
      view.query = field.value;
      view.addEventListener('war-action', ({ detail }) => {
        if (detail.action === 'clear-filters') form.reset();
      });
    },
  },
  {
    react: `const { register, watch, reset } = useForm({ defaultValues: { query: '' } });
return <>
  <input aria-label="Search query" {...register('query')} />
  <WarEmptyState type="no-results" query={watch('query')}
    onAction={({ detail }) => { if (detail.action === 'clear-filters') reset(); }} />
</>;`,
    angular: `<input aria-label="Search query" [formControl]="query" />
<war-empty-state-angular type="no-results" [query]="query.value ?? ''"
  (action)="$event.detail.action === 'clear-filters' && query.reset()" />`,
    vue: `<input aria-label="Search query" v-model="query" />
<WarEmptyState type="no-results" :query="query"
  @action="$event.detail.action === 'clear-filters' && (query = '')" />`,
    blazor: `<InputText aria-label="Search query" @bind-Value="Filter.Query" />
<WarEmptyState Type="@(System.Text.Json.JsonSerializer.SerializeToElement("no-results"))" Query="@Filter.Query" OnAction="HandleAction" />`,
  },
);
