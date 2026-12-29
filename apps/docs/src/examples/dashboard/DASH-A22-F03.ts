import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F03',
  'Override a few texts',
  'Overridden keys show your value, the rest keep the base one, and each says where it came from.',
  {
    code: "{ messages: { dashGrip: 'Drag {title}' } }",
    options: () => ({
      messages: { dashGrip: 'Drag {title}', dashLabel: 'My board' },
    }),
    setup({ language, field, select, button, panel }) {
      const list = panel();
      const messages: Record<string, string> = {
        dashGrip: 'Drag {title}',
        dashLabel: 'My board',
      };
      let key = 'dashRole';
      const draw = () => {
        language.setMessages(messages);
        list.textContent = ['dashGrip', 'dashLabel', 'dashRole', 'dashEmpty']
          .map((name) => `${name}: ${language.getMessageSource(name)}`)
          .join(' | ');
      };
      select(
        'Key',
        ['dashRole', 'dashGrip', 'dashLabel', 'dashEmpty'],
        key,
        (value) => (key = value),
      );
      const input = field('Value', 'My value', () => {});
      button('Add override', () => {
        messages[key] = input.value;
        draw();
      });
      button('Remove override', () => {
        delete messages[key];
        draw();
      });
      draw();
    },
  },
);
