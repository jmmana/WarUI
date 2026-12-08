import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A10-F06',
  title: 'Forms and state stores',
  description:
    'A small store drives the window and a form marks it dirty; outside updates do not fight typing.',
  expected: 'Type, then update the store: your unsaved text is kept.',
  windows: [
    {
      content:
        '<form><input aria-label="Title" name="title" value="Draft"></form>',
    },
  ],
  setup: ({ win, button, log }) => {
    const store = { title: 'Draft' };
    const input = win.querySelector('input')!;
    input.addEventListener('input', () => {
      win.dirty = input.value !== store.title;
    });
    button('External update', () => {
      store.title = 'Updated elsewhere';
      if (!win.dirty) input.value = store.title;
      log(win.dirty ? 'kept your edit' : 'applied');
    });
    button('Save', () => {
      store.title = input.value;
      win.dirty = false;
      log(`store: ${store.title}`);
    });
    button('Reset', () => {
      input.value = store.title;
      win.dirty = false;
    });
  },
});
