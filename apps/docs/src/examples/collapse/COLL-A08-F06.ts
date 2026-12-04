import { check } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/collapse-framework-example.js';

export default frameworkExample(
  {
    featureId: 'COLL-A08-F06',
    title: 'Forms and external state',
    description:
      'Keep editable values in the host form. The section opens when it holds a validation error and resets with the form.',
    expectedBehavior:
      'Editing sets dirty state. Resetting the form closes the section and clears dirty state.',
    controls: [check('external', 'Simulate an external update')],
    async render(target, { external }) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const view = await native(target, 'Shipping details');
      form.append(view);
      const label = doc.createElement('label');
      label.textContent = 'Address ';
      const field = doc.createElement('input');
      field.name = 'address';
      field.value = external ? 'External value' : '';
      label.append(field);
      view.replaceChildren(label);
      const reset = doc.createElement('button');
      reset.type = 'reset';
      reset.textContent = 'Reset form';
      form.append(reset);
      target.prepend(form);
      const output = panel(target, 'Dirty state');
      const sync = (dirty: boolean) => {
        output.value = dirty ? 'Dirty' : 'Clean';
      };
      form.addEventListener('input', () => {
        sync(true);
        void view.show();
      });
      form.addEventListener('reset', () =>
        queueMicrotask(() => {
          sync(false);
          void view.hide();
        }),
      );
      sync(false);
      if (external) void view.show();
    },
  },
  {
    react: `const { register, formState: { isDirty }, reset } = useForm();
return <form>
  <WarCollapse label="Shipping" open={isDirty}><input {...register('address')} /></WarCollapse>
  <button type="button" onClick={() => reset()}>Reset</button>
</form>;`,
    angular: `<war-collapse-angular label="Shipping" [open]="form.dirty">
  <input [formControl]="address" />
</war-collapse-angular>`,
    vue: `<WarCollapse label="Shipping" :open="meta.dirty">
  <input v-model="address" />
</WarCollapse>`,
    blazor: `<EditForm Model="Model"><WarCollapse Label="Shipping" Open="@(JsonSerializer.SerializeToElement(context.IsModified()))">
  <InputText @bind-Value="Model.Address" />
</WarCollapse></EditForm>`,
  },
);
