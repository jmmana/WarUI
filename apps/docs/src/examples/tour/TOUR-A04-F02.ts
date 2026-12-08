import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F02',
  'Multi-page tours',
  'A step on another route asks the host to navigate and the tour resumes on arrival.',
  {
    setup: ({ s, stage, button, el, show }) => {
      const page = el('strong', 'Page: home');
      stage.append(page);
      s.route = 'home';
      s.steps = [
        { title: 'On the home page', route: 'home' },
        { title: 'On the reports page', route: 'reports' },
      ];
      s.addEventListener('war-navigate', (event) => {
        const { route } = (event as CustomEvent<{ route: string }>).detail;
        page.textContent = `Page: ${route}`;
        s.route = route;
      });
      show();
      button('Next', () => s.next());
    },
    code: "const page = el('strong', 'Page: home');\nstage.append(page);\ns.route = 'home';\ns.steps = [{ title: 'On the home page', route: 'home' }, { title: 'On the reports page', route: 'reports' }];\ns.addEventListener('war-navigate', (event) => { const { route } = (event as CustomEvent<{ route: string }>).detail; page.textContent = `Page: ${route}`; s.route = route; });\nshow();\nbutton('Next', () => s.next());",
  },
);
