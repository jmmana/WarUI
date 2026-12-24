'use client';

import '@warlockcode/warui';
import { WarButton } from '@warlockcode/warui-react';
import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);
  return (
    <p>
      <WarButton onClick={() => setCount(count + 1)}>Add</WarButton>{' '}
      <output aria-label="Count">{count}</output>
    </p>
  );
}
