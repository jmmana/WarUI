import { choice, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F17',
  title: 'Custom semantic type registration',
  description: 'Register your own type once and use it like a built-in one.',
  expectedBehavior:
    'The security type shows its icon, is announced as an alert and stays until closed.',
  controls: [
    text('name', 'Type name', 'security'),
    text('icon', 'Icon', 'S'),
    choice('politeness', 'Politeness', 'assertive', ['polite', 'assertive']),
  ],
  code: "registerType('security', { icon: '🛡', politeness: 'assertive', duration: 0, tokens: { tone: 'var(--war-color-danger)' } });\ntoast('New device login', { type: 'security' });",
  run({ toast, button, log, values }) {
    button('Register and show', async () => {
      const { registerType } = await import('@warlockcode/warui');
      registerType(String(values.name), {
        icon: String(values.icon),
        politeness: values.politeness === 'assertive' ? 'assertive' : 'polite',
        duration: 0,
        tokens: { tone: 'var(--war-color-danger)' },
      });
      toast('New device login', { type: String(values.name) });
      log(`registered: ${String(values.name)}`);
    });
  },
});
