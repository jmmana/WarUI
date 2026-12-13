export interface WarGridRecordedStep {
  readonly type: 'key' | 'pointer';
  readonly target: string;
  readonly detail: string;
}

/** Records user interactions and exports them as a test body. */
export function createGridInteractionRecorder() {
  const steps: WarGridRecordedStep[] = [];
  return {
    steps,
    keyboard(target: string, key: string) {
      steps.push({ type: 'key', target, detail: key });
    },
    pointer(target: string, action = 'click') {
      steps.push({ type: 'pointer', target, detail: action });
    },
    exportTest(name: string): string {
      const body = steps.map((s) =>
        s.type === 'key'
          ? `  await tester.keyboard(${JSON.stringify(s.target)}, ${JSON.stringify(s.detail)});`
          : `  await tester.pointer(${JSON.stringify(s.target)}, ${JSON.stringify(s.detail)});`,
      );
      return [`it(${JSON.stringify(name)}, async () => {`, ...body, '});'].join(
        '\n',
      );
    },
  };
}
