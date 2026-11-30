# WarUI documentation

Build with `pnpm --filter docs build` and serve the result with
`pnpm --filter docs preview`. The root workspace build includes the app.

Add an example under `src/examples/<component>/<feature-id>.ts`.
Export the example object defined in `src/lib/examples.ts` as the default export.
Use the same feature ID in the file name and object. The folder and ID determine
the deep link. Navigation and search include the file automatically. Optional
`element` metadata connects the example to the Custom Elements Manifest.
