import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F08', {
  title: 'Option avatars and people',
  text: 'People show an avatar or their initials.',
  props: {
    options: [
      { value: 'ada', label: 'Ada Lovelace', person: true },
      { value: 'alan', label: 'Alan Turing', person: true },
    ],
  },
});
