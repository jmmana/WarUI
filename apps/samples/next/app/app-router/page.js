// A server component: it renders a wrapper itself and hands state to a client one.
import { WarButton } from '@warlockcode/warui-react';
import { createElement as h } from 'react';
import Counter from './counter.js';

export default function Page() {
  return h(
    'main',
    null,
    h('h1', null, 'App router'),
    h(WarButton, null, 'From the server'),
    h(Counter),
  );
}
