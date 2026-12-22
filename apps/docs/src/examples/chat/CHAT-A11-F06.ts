import {
  answerWithSources,
  button,
  chatExample,
  chatSource,
  fakeStream,
  longChat,
  makeChat,
  motionControl,
  sample,
  status,
} from '../../lib/chat-example.js';
import { nestedChat } from '../../lib/chat-cwd.js';

void [
  answerWithSources,
  button,
  fakeStream,
  longChat,
  motionControl,
  sample,
  status,
];

export default chatExample(
  {
    featureId: 'CHAT-A11-F06',
    title: 'Focus management',
    description:
      'Focus targets: send keeps the composer focused; a removed message moves focus to the composer; scrolling never moves focus; autofocus is opt-in. focusComposer() moves focus on demand. The second button puts a chat inside another shadow root, as an embeddable widget does: the shortcuts and quick replies read the composed path and their own root.',
    expectedBehavior:
      'Focus is never lost to the page body. In the nested chat, Escape stops the answer, "?" typed in the composer is just text, and the arrow keys move between the options.',
    controls: [
      {
        name: 'autofocus',
        label: 'Autofocus',
        type: 'checkbox',
        default: false,
      },
    ],
    render(target, values) {
      void values;
      const chat = makeChat(target, {
        autofocus: values.autofocus ? '' : false,
      });
      const composer = target.ownerDocument.createElement('war-chat-composer');
      composer.slot = 'composer';
      chat.append(composer);
      button(target, 'focusComposer()', () => chat.focusComposer());
      button(target, 'Nest a chat in a shadow root', () => nestedChat(target));
    },
  },
  (frame) => chatSource(frame, [['autofocus', true]]),
);
