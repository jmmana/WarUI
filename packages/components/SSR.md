# WarButton server rendering smoke tests

The browser suite checks the server response for `<war-button>` and its
projected label before client code runs. To repeat the checks in CI, run
`pnpm run test:e2e` after the workspace build.

| Target                    | Exact versions                                 | Result                                                                 |
| ------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------- |
| Next.js Pages Router      | Next.js 16.4.6, React 19.3.1, React DOM 19.3.1 | Pass — HTTP response contains the custom element and label             |
| Angular SSR               | Angular 22.3.0                                 | Pass — `renderApplication` returns the custom element and label        |
| Blazor interactive Server | .NET SDK 10.0.404, ASP.NET Core 10.0.15        | Pass — prerendered HTTP response contains the custom element and label |

These results are from direct, browser-free development probes. The Playwright
suite repeats each check on GitHub Actions.
