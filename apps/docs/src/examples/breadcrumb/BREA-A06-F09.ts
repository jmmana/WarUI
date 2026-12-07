import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F09',
    title: 'Wizard step trail',
    description:
      'Completed steps are links, the current step is marked and later steps are locked.',
    expectedBehavior:
      'Completed steps link, the current one is marked and later ones are locked.',
    controls: [
      {
        name: 'step',
        label: 'Current step',
        type: 'number',
        default: 1,
        min: 0,
        max: 3,
      },
      { name: 'jump', label: 'Allow jump', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'mode="steps", allowJump',
        description:
          'Completed steps are links, the current step is marked and later steps are locked.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Cart', href: '#cart' },
      { label: 'Address', href: '#address' },
      { label: 'Payment', href: '#payment' },
      { label: 'Confirm', href: '#confirm' },
    ];
    trail.mode = 'steps';
    trail.currentIndex = Number(values.step);
    trail.allowJump = values.jump === true;
  },
);
