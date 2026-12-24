// Proves that a wrong prop type is a compile error in React, Angular, Vue and C#. Every compiler
// behind an editor builds the same small app twice: with a right value and with a wrong one.
// Build the packages first: pnpm run build.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const samples = join(root, 'apps/samples');

const tsconfig = (extra = {}) =>
  JSON.stringify({
    compilerOptions: {
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      target: 'es2022',
      module: 'esnext',
      moduleResolution: 'bundler',
      jsx: 'react-jsx',
      lib: ['es2022', 'dom'],
      experimentalDecorators: true,
    },
    ...extra,
  });

const frameworks = [
  {
    name: 'React',
    parent: join(root, 'packages/react'),
    files: (value) => ({
      'tsconfig.json': tsconfig({ files: ['app.tsx'] }),
      'app.tsx': `import { WarButton } from '@warlockcode/warui-react';
export const app = <WarButton loading={${value}}>Save</WarButton>;\n`,
    }),
    command: (folder) => [
      'pnpm',
      ['exec', 'tsc', '-p', join(folder, 'tsconfig.json')],
    ],
  },
  {
    name: 'Vue',
    parent: samples,
    files: (value) => ({
      'tsconfig.json': tsconfig({ files: ['app.ts'] }),
      'app.ts': `import { WarButton } from '@warlockcode/warui-vue';
import { h } from 'vue';
export const app = h(WarButton, { loading: ${value} });\n`,
    }),
    command: (folder) => [
      'pnpm',
      ['exec', 'tsc', '-p', join(folder, 'tsconfig.json')],
    ],
  },
  {
    name: 'Angular',
    parent: samples,
    files: (value) => ({
      'tsconfig.json': tsconfig({
        files: ['app.ts'],
        angularCompilerOptions: { strictTemplates: true },
      }),
      'app.ts': `import { Component } from '@angular/core';
import { WarButton } from '@warlockcode/warui-angular';

@Component({
  selector: 'app-root',
  imports: [WarButton],
  template: '<war-button-angular [loading]="value">Save</war-button-angular>',
})
export class App {
  readonly value = ${value};
}\n`,
    }),
    command: (folder) => [
      'pnpm',
      ['exec', 'ngc', '-p', join(folder, 'tsconfig.json'), '--noEmit'],
    ],
  },
  {
    name: 'C#',
    parent: join(root, 'dotnet'),
    files: (value) => ({
      'TypeCheck.csproj': `<Project Sdk="Microsoft.NET.Sdk.Razor">
  <PropertyGroup><TargetFramework>net10.0</TargetFramework></PropertyGroup>
  <ItemGroup><ProjectReference Include="../src/WarUI.Blazor/WarUI.Blazor.csproj" /></ItemGroup>
</Project>\n`,
      'App.razor': `@using WarUI.Blazor.Generated\n<WarButton Loading='@(${value === 'true' ? 'true' : '"yes"'})' />\n`,
    }),
    command: (folder) => [
      'dotnet',
      ['build', folder, '--nologo', '-v', 'quiet'],
    ],
  },
];

/** Writes the app in a throwaway folder, compiles it and returns the outcome. */
function compile(framework, value) {
  mkdirSync(framework.parent, { recursive: true });
  const folder = mkdtempSync(join(framework.parent, '.type-check-'));
  try {
    for (const [name, text] of Object.entries(framework.files(value))) {
      mkdirSync(dirname(join(folder, name)), { recursive: true });
      writeFileSync(join(folder, name), text);
    }
    const [program, args] = framework.command(folder);
    const run = spawnSync(program, args, { cwd: samples, encoding: 'utf8' });
    return { ok: run.status === 0, output: `${run.stdout}${run.stderr}` };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const isTypeError = /TS2322|TS2769|CS0029|CS1503|CS1662/;
let failures = 0;
for (const framework of frameworks) {
  const right = compile(framework, 'true');
  const wrong = compile(framework, "'yes'");
  const line = wrong.output.split('\n').find((text) => isTypeError.test(text));
  const passed = right.ok && !wrong.ok && Boolean(line);
  console.log(
    `${passed ? 'ok' : 'FAIL'} ${framework.name}: ${line?.trim().slice(-200) ?? 'no type error'}`,
  );
  if (!passed) {
    failures++;
    console.log((right.ok ? wrong.output : right.output).slice(0, 1500));
  }
}
process.exit(failures ? 1 : 0);
