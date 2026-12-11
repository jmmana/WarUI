import { warAppBarExample } from '../../lib/app-bar-example.js';
export default warAppBarExample(
  'APPB-A10-F05',
  'Route-scoped page context',
  'Switch routes to replace the title and breadcrumbs and clear bulk selection.',
  {
    setup: ({ bar, button }) => {
      bar.headingLevel = 1;
      for (const route of ['Dashboard', 'Project Members', 'Settings'])
        button(route, () => {
          bar.selectionMode = false;
          bar.selectedCount = 0;
          bar.setPageMeta({
            pageTitle: route,
            breadcrumbs:
              route === 'Project Members'
                ? [
                    { label: 'Projects', href: '#projects' },
                    { label: 'Acme', href: '#acme' },
                    { label: 'Members' },
                  ]
                : [],
          });
        });
      button('Toggle Bulk Selection', () => {
        bar.selectionMode = !bar.selectionMode;
        bar.selectedCount = bar.selectionMode ? 3 : 0;
      });
    },
    code: `// Angular shell: provideWarAppBar(), then service.attach(element, destroyRef).
// Routed child:
service.connectRoute(inject(ActivatedRoute), inject(DestroyRef));
service.setSelection(3, inject(DestroyRef));`,
  },
);
