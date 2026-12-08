import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F06',
  title: 'Window groups and tabs',
  description:
    'Windows with the same group share a frame with tabs that can be detached.',
  expected:
    'Switch tabs; double click a tab or press the arrow to pull it out.',
  attributes: [['group', 'docs']],
  windows: [
    { heading: 'Readme', group: 'demo-tabs', width: '320' },
    { heading: 'License', group: 'demo-tabs', width: '320' },
    { heading: 'Changes', group: 'demo-tabs', width: '320' },
  ],
});
