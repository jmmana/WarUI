# WarUI documentation

Run locally with `pnpm --filter docs dev`. It first builds the workspace packages the site imports
(Angular and Vue included), because their exports point at `dist/`. After you edit a package, restart
it or rebuild that package.

Import packages by name (`@warlockcode/warui/components/...`), never by a relative path into
`packages/*/src`: that loads a second copy of the component and its tag is registered twice. A `?raw`
import, which only reads the text, is fine.

Build with `pnpm --filter docs build` and serve the result with
`pnpm --filter docs preview`. The root workspace build includes the app.

Add an example under `src/examples/<component>/<feature-id>.ts`.
Export the example object defined in `src/lib/examples.ts` as the default export.
Use the same feature ID in the file name and object. The folder and ID determine
the deep link. Navigation and search include the file automatically. Optional
`element` metadata connects the example to the Custom Elements Manifest.
