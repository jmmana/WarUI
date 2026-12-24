// A server component: it renders a wrapper itself and hands state to a client one.
import { WarButton } from '@warlockcode/warui-react';
import Counter from './counter.js';

export default function Page() {
  return (
    <main>
      <h1>App router</h1>
      <WarButton>From the server</WarButton>
      <Counter />
    </main>
  );
}
