import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div><label for="a02f04-address-city">City</label><input id="a02f04-address-city" name="address.city" /></div>
<div><label for="a02f04-address-zip">Postal code</label><input id="a02f04-address-zip" name="address.zip" /></div>
<div><label for="a02f04-item-name">First item</label><input id="a02f04-item-name" name="items[0].name" /></div>
<div><label for="a02f04-item-price">Price</label><input id="a02f04-item-price" name="items[0].price" type="number" min="0" /></div>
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
