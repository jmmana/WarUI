import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F03', {
  title: 'Price and plan comparison cards',
  text: 'Plan cards list features, switch billing and mark the best.',
  props: {
    variant: 'plan',
    currency: 'USD',
    options: [
      {
        value: 'solo',
        label: 'Solo',
        price: 5,
        priceYearly: 50,
        features: ['1 seat'],
      },
      {
        value: 'team',
        label: 'Team',
        price: 20,
        priceYearly: 200,
        features: ['10 seats', 'Roles'],
        recommended: true,
      },
    ],
  },
  setup({ element, button }) {
    button('Monthly or yearly', () => {
      element.billing = element.billing === 'monthly' ? 'yearly' : 'monthly';
    });
  },
});
