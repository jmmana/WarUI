// The shell and its fallback are sent first; the slow part follows in the same response.
import { WarButton } from '@warlockcode/warui-react';
import { createElement as h, Suspense } from 'react';

export const dynamic = 'force-dynamic';

async function Report() {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return h(WarButton, null, 'Streamed report');
}

export default function Page() {
  return h(
    'main',
    null,
    h('h1', null, 'Streaming'),
    h(
      Suspense,
      { fallback: h(WarButton, { loading: true }, 'Loading report') },
      h(Report),
    ),
  );
}
