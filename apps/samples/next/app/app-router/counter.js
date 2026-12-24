'use client';

import '@warlockcode/warui';
import { WarButton } from '@warlockcode/warui-react';
import { createElement as h, useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);
  return h(
    'p',
    null,
    h(WarButton, { onClick: () => setCount(count + 1) }, 'Add'),
    h('output', { 'aria-label': 'Count' }, count),
  );
}
