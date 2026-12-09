import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F08',
    title: 'Typed API and events',
    description:
      'Every event is a CustomEvent with a typed detail, shown next to the observed value.',
    expectedBehavior:
      'Pick an event: its detail type and the last observed detail are listed.',
    controls: [
      choice('event', 'Event', 'war-show', [
        'war-show',
        'war-hide',
        'war-position',
        'war-content-change',
      ]),
    ],
    render(target, { event }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const types: Record<string, string> = {
        'war-show':
          'CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>',
        'war-hide':
          'CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>',
        'war-position':
          'CustomEvent<{x:number;y:number;placement:string;middleware:readonly string[]}>',
        'war-content-change': 'CustomEvent<{content:string;previous:string}>',
      };
      const tooltip = tip(button('Typed trigger'), {
        content: 'Typed',
        openDelay: 0,
      });
      log.textContent = `${String(event)}: ${types[String(event)]}`;
      tooltip.addEventListener(String(event), (e) => {
        log.textContent = `${String(event)}: ${types[String(event)]}\ndetail = ${JSON.stringify((e as CustomEvent).detail, (key, value) => (value instanceof Element ? value.tagName : value))}`;
      });
      tooltip.content = 'Typed again';
      tooltip.show?.();
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  "tip.addEventListener('war-show', (event: CustomEvent<WarTooltipVisibilityDetail>) => {});",
);
