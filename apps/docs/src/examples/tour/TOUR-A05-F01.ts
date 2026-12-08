import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F01',
  'Onboarding checklist',
  'A checklist shows progress; tasks start a tour or follow a link.',
  {
    setup: ({ s, button }) => {
      s.register('profile', { steps: [{ title: 'Fill in your profile' }] });
      s.checklist = [
        { id: 'profile', label: 'Complete your profile', tour: 'profile' },
        { id: 'docs', label: 'Read the guide', href: '#guide' },
        { id: 'invite', label: 'Invite a colleague', done: true },
      ];
      button('Finish tour', () => s.next());
    },
    code: "s.register('profile', { steps: [{ title: 'Fill in your profile' }] });\ns.checklist = [{ id: 'profile', label: 'Complete your profile', tour: 'profile' }, { id: 'docs', label: 'Read the guide', href: '#guide' }, { id: 'invite', label: 'Invite a colleague', done: true }];\nbutton('Finish tour', () => s.next());",
  },
);
