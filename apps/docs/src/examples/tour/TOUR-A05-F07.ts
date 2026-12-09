import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F07',
  'Guided forms and field help',
  'pattern="form" walks the fields of a form, requires them and ends with a summary.',
  {
    setup: ({ s, stage, el, show }) => {
      const form = el('form', '', { class: `${stage.className}-form` });
      for (const [name, label] of [
        ['fullname', 'Full name'],
        ['city', 'City'],
      ]) {
        const wrap = el('label', `${label} `);
        wrap.append(
          el('input', '', {
            name: name!,
            required: '',
            'data-tip': `Your ${label!.toLowerCase()}`,
          }),
        );
        form.append(wrap);
      }
      stage.append(form);
      s.pattern = 'form';
      s.form = `.${form.className}`;
      show();
    },
    code: "const form = el('form', '', { class: `${stage.className}-form` });\nfor (const [name, label] of [['fullname', 'Full name'], ['city', 'City']]) { const wrap = el('label', `${label} `); wrap.append(el('input', '', { name: name!, required: '', 'data-tip': `Your ${label!.toLowerCase()}` })); form.append(wrap); }\nstage.append(form);\ns.pattern = 'form';\ns.form = `.${form.className}`;\nshow();",
  },
);
