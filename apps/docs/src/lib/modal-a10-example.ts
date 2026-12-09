import { modalActions, modalArea } from './modal-feature-kit.js';

export const modalA10 = modalArea({
  'MODA-A10-F01': {
    title: 'Plain JavaScript usage',
    behavior: 'A tag, a method and a standard event are enough.',
    sources: {
      html: `<war-modal heading="Hello">Body</war-modal>
<script type="module">
  import '@warlockcode/warui';
  const modal = document.querySelector('war-modal');
  modal.addEventListener('war-open-change', (e) => console.log(e.detail));
  modal.show();
</script>`,
    },
  },
  'MODA-A10-F03': {
    title: 'Angular integration',
    behavior: 'The host binds open and listens to the change event.',
    props: { controlled: true },
    sources: {
      angular:
        '<war-modal-angular [open]="open" [controlled]="true" (war-open-change)="open = $event.detail.open" heading="Edit"></war-modal-angular>',
    },
  },
  'MODA-A10-F04': {
    title: 'Vue integration',
    behavior: 'The open state is bound both ways through the event.',
    props: { controlled: true },
    sources: {
      vue: '<WarModal :open="open" controlled @open-change="open = $event.detail.open" heading="Edit"><template #footer><button data-war-close="ok">OK</button></template></WarModal>',
    },
  },
  'MODA-A10-F05': {
    title: 'Blazor integration',
    behavior: 'The component takes child content and reports changes.',
    sources: {
      blazor:
        '<WarModal Open="@open" Heading="Edit"><p>Child content</p></WarModal>',
    },
  },
  'MODA-A10-F06': {
    title: 'Forms and state integration',
    behavior: 'A boolean adapter keeps host state and dialog in step.',
    content: modalActions,
    setup({ modal, say, button }) {
      button('Bind host state', () => {
        void import('@warlockcode/warui').then((ui) => {
          ui.bindModal(modal, ui.modalAdapters.boolean, true, (open) =>
            say(`Host state: ${open}.`),
          );
        });
      });
    },
  },
  'MODA-A10-F07': {
    title: 'Server-side rendering and hydration',
    behavior:
      'A server-rendered tag stays closed until the script upgrades it.',
    sources: {
      html: '<war-modal heading="Hello"><p>Rendered on the server</p></war-modal>\n<script type="module">import("@warlockcode/warui");</script>',
    },
  },
  'MODA-A10-F08': {
    title: 'Typed API and events',
    behavior: 'The status shows the typed event detail.',
    content: modalActions,
    sources: {
      html: "modal.addEventListener('war-open-change', (event: CustomEvent<WarModalOpenChangeDetail>) => event.detail.reason);",
    },
  },
  'MODA-A10-F09': {
    title: 'Data adapters',
    behavior: 'A selection adapter opens for an id and closes to null.',
    setup({ modal, say, button }) {
      button('Select order 7', () => {
        void import('@warlockcode/warui').then((ui) => {
          ui.bindModal(modal, ui.modalAdapters.selection, '7', (id) =>
            say(`Selected: ${id}.`),
          );
        });
      });
    },
  },
  'MODA-A10-F10': {
    title: 'Portals and micro-frontends',
    behavior: 'The modal renders in the body and can use another prefix.',
    props: { container: 'body' },
    sources: { html: "defineModalAs('acme'); // <acme-modal>" },
  },
  'MODA-A10-F11': {
    title: 'Lazy loading and bundlers',
    behavior: 'The library is imported only when the demo renders.',
    sources: {
      html: "button.onclick = async () => { await import('@warlockcode/warui'); modal.show(); };",
    },
  },
  'MODA-A10-F12': {
    title: 'Testing utilities per framework',
    behavior: 'Helpers open and press without internal selectors.',
    props: { buttons: [{ value: 'ok', label: 'OK' }] },
    setup({ modal, say, button }) {
      button('Run a scripted test', () => {
        void import('@warlockcode/warui').then(async (ui) => {
          await ui.modalTestUtils.open(modal);
          await ui.modalTestUtils.press(modal, 'ok');
          say(`Open after press: ${ui.modalTestUtils.state(modal).open}.`);
        });
      });
    },
  },
});
