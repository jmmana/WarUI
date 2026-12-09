import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A10-F08',
  'Form & survey wizard step integration (WarCarousel as validated multi-step deck)',
  'Application code keeps the deck on a step until its fields are valid.',
  {
    setup: ({ s, log, button, el }) => {
      s.draggable = false;
      s.arrows = false;
      s.keyboard = false;
      s.pagination = 'fraction';
      s.replaceChildren(
        ...['Name', 'Email', 'Done'].map((name) => {
          const step = el('form', '', {
            style: 'padding:1rem;border:1px solid',
          });
          step.append(el('label', `${name} `));
          if (name !== 'Done')
            step.append(
              el('input', '', {
                required: '',
                'aria-label': name,
                type: name === 'Email' ? 'email' : 'text',
              }),
            );
          return step;
        }),
      );
      button('Continue', () => {
        const step = s.slides[s.activeIndex] as HTMLFormElement;
        if (!step.reportValidity()) {
          log('this step is not valid yet');
          return;
        }
        s.next();
        log(`step ${s.activeIndex + 1}`);
      });
      button('Fill this step', () => {
        const input = s.slides[s.activeIndex]!.querySelector('input');
        if (input)
          input.value = input.type === 'email' ? 'a@example.com' : 'Ada';
      });
    },
    code: "s.draggable = false;\ns.arrows = false;\ns.keyboard = false;\ns.pagination = 'fraction';\ns.replaceChildren(...['Name', 'Email', 'Done'].map((name) => { const step = el('form', '', { style: 'padding:1rem;border:1px solid' }); step.append(el('label', `${name} `)); if (name !== 'Done') step.append(el('input', '', { required: '', 'aria-label': name, type: name === 'Email' ? 'email' : 'text' })); return step; }));\nbutton('Continue', () => { const step = s.slides[s.activeIndex] as HTMLFormElement; if (!step.reportValidity()) { log('this step is not valid yet'); return; } s.next(); log(`step ${s.activeIndex + 1}`); });\nbutton('Fill this step', () => { const input = s.slides[s.activeIndex]!.querySelector('input'); if (input) input.value = input.type === 'email' ? 'a@example.com' : 'Ada'; });",
  },
);
