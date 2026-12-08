import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F03',
  title: 'Wizard window',
  description:
    'Steps with back, next, progress and validation in a window of fixed size.',
  expected: 'Next is refused until the name is filled in.',
  windows: [{ open: false }],
  setup: ({ stage, button, log }) => {
    button('Start wizard', async () => {
      const { wizardWindow } = await import('@warlockcode/warui');
      const name = stage.ownerDocument.createElement('input');
      name.setAttribute('aria-label', 'Project name');
      wizardWindow({
        container: stage,
        heading: 'New project',
        boundary: 'parent',
        onFinish: () => log(`created ${name.value}`),
        steps: [
          { title: 'Name', content: name, validate: () => name.value !== '' },
          { title: 'Confirm', content: new Text('Ready to create.') },
        ],
      });
    });
  },
});
