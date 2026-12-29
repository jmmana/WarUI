import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F04',
  'Reorder a sentence with placeholders',
  'Edit the announcement, move a panel and read it in your word order.',
  {
    code: "{ messages: { dashMoved: 'Column {x}: {title} moved' } }",
    options: () => ({ messages: { dashMoved: 'Column {x}: {title} moved' } }),
    setup({ language, field, toggle, s, log }) {
      let template = 'Column {x}: {title} moved';
      let isEscaped = false;
      const draw = () =>
        language.setMessages({
          dashMoved: isEscaped ? `{{x}} ${template}` : template,
        });
      field('announce.moved template', template, (value) => {
        template = value;
        draw();
      });
      toggle('Literal braces', false, (value) => {
        isEscaped = value;
        draw();
      });
      s.addEventListener('war-announcement', (event) =>
        log((event as CustomEvent<{ message: string }>).detail.message),
      );
      log('Focus a panel, press Space, then an arrow key.');
    },
  },
);
