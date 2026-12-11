import { warAppBarExample } from '../../lib/app-bar-example.js';
export default warAppBarExample(
  'APPB-A10-F03',
  'Imperative control and isolated state',
  'Subscribe to semantic scroll and selection state; imperative controls preserve focus.',
  {
    setup: ({ bar, button, frame, log }) => {
      frame();
      bar.expandableSearch = true;
      button('Trigger expandSearch() via Hook', () => bar.expandSearch());
      button('Collapse search', () => bar.collapseSearch());
      button('Open mobile drawer', () => bar.openMobileDrawer());
      button('Close all menus', () => bar.closeAllMenus());
      const stop = bar.subscribe(() => {
        if (!bar.isConnected) {
          stop();
          return;
        }
        log(JSON.stringify(bar.getSnapshot()));
      });
    },
    code: `// React: mount this consumer below the shell to isolate its updates.
function Controls({ appBarRef }) {
  const { isScrolled, expandSearch } = useAppBar(appBarRef);
  return <button onClick={expandSearch}>Search (scrolled: {String(isScrolled)})</button>;
}`,
  },
);
