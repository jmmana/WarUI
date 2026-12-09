import { alertArea } from './alert-feature-example.js';

export const alertFrameworkExample = alertArea('A10', [
  {
    title: 'React component',
    text: 'WarAlert from @warlockcode/warui-react takes props and a ref.',
    message: 'Used from React.',
    setup: ({ alert, button, listen }) => {
      button('ref.hide()', () => alert.hide());
      button('ref.show()', () => alert.show());
      listen('open-change');
    },
  },
  {
    title: 'Angular component',
    text: 'The wrapper emits the same events.',
    message: 'Used from Angular.',
    setup: ({ alert, button, listen }) => {
      alert.closable = true;
      listen('dismiss', 'close');
      button('Show', () => alert.show());
    },
  },
  {
    title: 'Vue component',
    text: 'Reactive props drive the element.',
    message: 'Used from Vue.',
    setup: ({ alert, button }) => {
      for (const severity of ['info', 'success', 'error'])
        button(severity, () => {
          alert.severity = severity;
        });
    },
  },
  {
    title: 'Blazor component',
    text: 'Parameters map to properties.',
    message: 'Used from Blazor.',
    setup: ({ alert, button }) => {
      button('toggle()', () => alert.toggle());
    },
  },
  {
    title: 'Plain JavaScript',
    text: 'Everything works through the custom element.',
    message: 'Created with the DOM.',
    setup: ({ alert, button, listen }) => {
      button('Set heading attribute', () =>
        alert.setAttribute('heading', 'Plain DOM'),
      );
      listen('open-change');
    },
  },
  {
    title: 'Validation messages',
    text: 'Shows the native message of a form control.',
    message: 'Check the field.',
    setup: ({ alert, target }) => {
      const input = target.appendChild(
        target.ownerDocument.createElement('input'),
      );
      input.type = 'email';
      input.required = true;
      input.id = 'demo-mail';
      input.setAttribute('aria-label', 'Email');
      alert.validationFor = 'demo-mail';
    },
  },
  {
    title: 'Server rendering',
    text: 'Light DOM content is usable before hydration.',
    message: 'This text exists in server markup.',
    attrs: [['ssr-open', true]],
    setup: ({ alert, log }) => {
      log(alert.innerHTML);
    },
  },
  {
    title: 'Typed events',
    text: 'WarAlertEventMap types every payload.',
    message: 'Typed payloads.',
    setup: ({ alert, listen }) => {
      alert.primaryAction = { id: 'go', label: 'Go' };
      alert.closable = true;
      listen('action', 'dismiss', 'close');
    },
  },
  {
    title: 'Controlled and uncontrolled',
    text: 'defaultOpen starts closed; war-open-change reports changes.',
    message: 'Opened later.',
    attrs: [['default-open', 'false']],
    setup: ({ alert, button, listen }) => {
      alert.closable = true;
      listen('open-change');
      button('Toggle', () => alert.toggle());
    },
  },
  {
    title: 'Form-field wrapper',
    text: 'A label with input plus alert stays in sync.',
    message: 'Username',
    setup: ({ alert, target }) => {
      const field = target.appendChild(
        target.ownerDocument.createElement('label'),
      );
      field.id = 'demo-field';
      field.append('Username ');
      const input = field.appendChild(
        target.ownerDocument.createElement('input'),
      );
      input.minLength = 3;
      input.required = true;
      alert.validationFor = 'demo-field';
    },
  },
  {
    title: 'Event retargeting',
    text: 'Outside listeners see the host as target.',
    message: 'Composed events.',
    setup: ({ alert, target, log }) => {
      alert.primaryAction = { id: 'go', label: 'Go' };
      target.addEventListener('war-action', (event) =>
        log((event.target as Element).localName),
      );
    },
  },
  {
    title: 'Tree-shakeable entry points',
    text: 'Import only the alert module in each framework.',
    message: 'One component, one entry.',
    setup: ({ log }) => {
      log("import '@warlockcode/warui/components/alert';");
    },
  },
]);
