import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A01-F12',
    title: 'Visibility events',
    description:
      'war-show, war-shown, war-hide and war-hidden carry the cause. war-show and war-hide are cancelable.',
    expectedBehavior:
      'With "Block hiding" on, hiding is canceled and the backdrop stays open; the log lists every event with its cause.',
    controls: [check('block', 'Block hiding', false)],
    render(target, { block }) {
      const demo = backdropDemo(target, [['open', true]]);
      const log = target.ownerDocument.createElement('ol');
      log.style.cssText = 'position:relative;z-index:2000;margin:0';
      demo.stage.append(log);
      for (const name of ['show', 'shown', 'hide', 'hidden'])
        demo.backdrop.addEventListener(`war-${name}`, (event) => {
          if (name === 'hide' && block) event.preventDefault();
          const item = target.ownerDocument.createElement('li');
          const { cause } = (event as CustomEvent<{ cause: string }>).detail;
          item.textContent = `war-${name} (${cause})${event.defaultPrevented ? ' canceled' : ''}`;
          log.append(item);
        });
    },
  },
  (frame) => backdropSource(frame, '', [['open', true]]),
);
