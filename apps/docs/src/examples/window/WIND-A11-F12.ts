import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F12',
  title: 'Reference states and diagnostics',
  description:
    'A list of states for visual checks and an opt-in local diagnostics panel.',
  expected: 'Step through the states and show diagnostics.',
  windows: [{ height: '240' }],
  setup: ({ win, button, log }) => {
    let index = 0;
    button('Next state', async () => {
      const { windowReferenceStates } = await import('@warlockcode/warui');
      const state =
        windowReferenceStates[index++ % windowReferenceStates.length]!;
      Object.assign(win, {
        modal: false,
        windowState: 'normal',
        busy: false,
        dirty: false,
        badge: '',
        collapsed: false,
        frameless: false,
        theme: '',
        resizable: false,
        grips: false,
        ...state.properties,
      });
      log(state.name);
    });
    button('Diagnostics', () => {
      win.diagnosticsPanel = !win.diagnosticsPanel;
    });
  },
});
