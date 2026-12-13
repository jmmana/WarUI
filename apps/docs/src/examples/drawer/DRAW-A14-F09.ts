import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F09',
  title: 'Playwright harness and locator fixtures',
  description:
    'Playwright users get a typed WarDrawerLocator page-object and a test fixture that enables test mode automatically. The locator offers open, close(reason), expectOpen, expectFocusTrapped and expectFocusReturnedTo helpers. This makes E2E tests reliable on Chromium, Firefox and WebKit.',
  expected:
    'Each scenario plays back its recorded steps on the live example, with the locator calls highlighted. Turning test mode off shows the additional waiting the locator does automatically.',
});
