import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F06',
  title: 'Avatar slot',
  description: 'An image or element before the text, for people or sources.',
  expectedBehavior: 'The toast shows a round avatar before the title.',
  code: "toast('Ana commented', {\n  avatar: 'https://example.com/ana.png',\n});",
  run({ toast, button }) {
    const png =
      'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 8 8%22%3E%3Ccircle cx=%224%22 cy=%224%22 r=%224%22 fill=%22gray%22/%3E%3C/svg%3E';
    button('Image avatar', () =>
      toast('Ana commented', {
        description: 'On your report',
        avatar: png,
        icon: null,
      }),
    );
    button('Element avatar', () => {
      const avatar = document.createElement('b');
      avatar.textContent = 'AB';
      toast('Ben joined', { avatar, icon: null });
    });
  },
});
