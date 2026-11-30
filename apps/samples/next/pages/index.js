import { createElement } from 'react';
import { WarButton } from '@warlockcode/warui-react';

export default function Page() {
  return createElement(
    'main',
    null,
    createElement('h1', null, 'WarButton SSR'),
    createElement(WarButton, { type: 'submit' }, 'Save'),
  );
}
