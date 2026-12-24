import { dataviewExample } from '../../lib/data-view-example.js';
import { createPanel, createViewBus, setBusTable } from '../../lib/data-view-bus-demo.js';
import { createField, createSelect, createToggle } from '../../lib/data-view-state-demo.js';

const COMMANDS = ['cmd:select', 'cmd:reveal', 'cmd:navigate', 'cmd:setFilter', 'cmd:clearFilter'];

export default dataviewExample({
  id: 'DATA-A12-F17',
  title: 'Integration Event Bus',
  expected:
    'Using the grid logs events with their time. Publishing cmd:select with {"keys":[1,2]} selects those rows. A command sent on another channel does nothing, and one that does not fit its topic logs view:error. Frames do not share a bus: forward the topics you need with postMessage.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    const doc = element.ownerDocument;
    setBusTable(element, 8);
    const channel = doc.createElement('input');
    channel.value = 'team';
    createField(element, 'Channel', channel);
    let bus = createViewBus(element, { busChannel: channel.value });
    const filter = createSelect(element, 'Show topics', ['all', 'view:', 'cmd:']);
    const paused = createToggle(element, 'Pause logging');
    const topic = createSelect(element, 'Publish topic', COMMANDS);
    const payload = doc.createElement('input');
    payload.value = '{"keys":[1,2]}';
    createField(element, 'Payload (JSON)', payload);
    const traffic = createPanel(element, 'Traffic');
    const lines = traffic.appendChild(doc.createElement('ol'));
    lines.setAttribute('role', 'log');
    lines.setAttribute('aria-label', 'Bus events');
    const listen = () =>
      bus.subscribe('*', (value, name) => {
        const shown = filter.value === 'all' || name.includes(filter.value);
        if (paused.checked || !shown) return;
        const line = lines.appendChild(doc.createElement('li'));
        line.textContent = `${new Date().toLocaleTimeString()} ${name} ${JSON.stringify(value)}`;
        while (lines.childElementCount > 8) lines.firstElementChild!.remove();
      });
    listen();
    channel.addEventListener('change', () => {
      bus = createViewBus(element, { busChannel: channel.value });
      listen();
    });
    const publish = (on: string) => {
      try {
        bus.publish(`${on}/${topic.value}`, JSON.parse(payload.value));
      } catch {
        log('The payload is not JSON');
      }
    };
    button('Publish', () => publish(channel.value));
    button('Publish on another channel', () => publish(`not-${channel.value}`));
  },
});
