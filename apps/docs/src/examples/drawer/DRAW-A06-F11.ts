import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F11',
  title: 'Form-submit footer pattern',
  description: 'A footer button submits the form in the body.',
  expected:
    'Save with an empty name is blocked; with a name the drawer closes with the result.',
  attributes: [['heading', 'New project']],
  setup: (drawer, log) => {
    const doc = drawer.ownerDocument;
    const form = doc.createElement('form');
    form.id = 'drawer-form';
    form.innerHTML = '<label>Name <input name="name" required></label>';
    const save = doc.createElement('button');
    save.slot = 'footer';
    save.setAttribute('form', form.id);
    save.textContent = 'Save';
    form.onsubmit = (event) => {
      event.preventDefault();
      const name = String(new FormData(form).get('name'));
      form.reset();
      void drawer.hide('saved', name).then(() => log('saved: ' + name));
    };
    drawer.append(form, save);
  },
});
