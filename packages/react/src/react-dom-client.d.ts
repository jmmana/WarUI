// Minimal types for the test-only `react-dom/client` import: react-dom ships
// no types and @types/react-dom is not installed in this workspace.
declare module 'react-dom/client' {
  import type { ReactNode } from 'react';
  export interface Root {
    render(children: ReactNode): void;
    unmount(): void;
  }
  export function createRoot(container: Element | DocumentFragment): Root;
}
