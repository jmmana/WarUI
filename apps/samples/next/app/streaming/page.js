// The shell and its fallback are sent first; the slow part follows in the same response.
import { WarButton } from '@warlockcode/warui-react';
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';

async function Report() {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return <WarButton>Streamed report</WarButton>;
}

export default function Page() {
  return (
    <main>
      <h1>Streaming</h1>
      <Suspense fallback={<WarButton loading>Loading report</WarButton>}>
        <Report />
      </Suspense>
    </main>
  );
}
