import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div><label for="address-city">City</label><input id="address-city" name="address.city" /></div>
<div><label for="address-zip">Postal code</label><input id="address-zip" name="address.zip" /></div>
<div><label for="item-name">First item</label><input id="item-name" name="items[0].name" /></div>
<div><label for="item-price">Price</label><input id="item-price" name="items[0].price" type="number" min="0" /></div>
${ACTIONS}`;

const example: Example = {
  featureId: 'FORM-A02-F04',
  title: 'Nested paths and lists',
  description:
    'Field names such as address.city and items[0].price build nested objects and arrays.',
  expectedBehavior:
    'Typing updates a nested object; numbers arrive as numbers.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources('', fields, ''),
  async render(target, values) {
    void values;
    await renderForm(target, {
      fields,
      show: 'values',
    });
  },
};

export default example;
