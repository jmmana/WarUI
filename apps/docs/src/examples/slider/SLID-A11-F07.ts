import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  choice,
  logEvents,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A11-F07',
    title: 'Error boundaries and recovery',
    description:
      'Contains errors thrown by custom tooltip formatters, renderers, adapters, or submit handlers while keeping the last good value and offering retry recovery.',
    expectedBehavior:
      'Injecting a fault shows an accessible error state, emits war-slider-error, and recovers on retry().',
    controls: [
      choice('faultType', 'Fault type', 'none', [
        'none',
        'formatter',
        'renderer',
        'adapter',
      ]),
    ],
    render(target, { faultType }) {
      const doc = target.ownerDocument;
      let fault = String(faultType);
      const el = slider(doc, '', [
        ['label', 'Fault-tolerant gain'],
        ['min', '0'],
        ['max', '100'],
        ['value', '55'],
        ['show-value', true],
      ]) as WarSlider;

      el.tooltipFormat = (val) => {
        if (fault === 'formatter') {
          throw new Error('Formatter failed on current value');
        }
        return `${val} dB`;
      };
      el.thumbTemplate = (_val, formatted) => {
        if (fault === 'renderer') {
          throw new Error('Thumb renderer threw');
        }
        return formatted;
      };
      el.adapter = {
        fromModel(model: unknown) {
          if (fault === 'adapter') {
            throw new Error('Adapter conversion failed');
          }
          return typeof model === 'number' ? model : 55;
        },
        toModel(val) {
          return val;
        },
      };

      const injectBtn = actionButton(doc, 'Trigger fault & recover on retry', () => {
        if (fault === 'adapter') {
          el.fromModel({ broken: true });
        } else {
          el.requestUpdate();
        }
      });
      const clearBtn = actionButton(doc, 'Fix fault & retry()', () => {
        fault = 'none';
        el.retry();
      });

      target.append(stack(doc, el, row(doc, injectBtn, clearBtn)));
      logEvents(target, el, ['war-slider-error', 'war-slider-retry']);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Fault-tolerant gain'],
      ['min', '0'],
      ['max', '100'],
      ['value', '55'],
      ['show-value', true],
    ]),
);
