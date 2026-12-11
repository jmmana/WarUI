describe('WarSelect state restore', () => {
  it('SELE-A15-F24 honours restoreState', async () => {
    const el = await create({});
    (
      el as unknown as { formStateRestoreCallback(s: unknown): void }
    ).formStateRestoreCallback('apple');
    expect(el.getValue()).toBe('apple');
    el.restoreState = false;
    (
      el as unknown as { formStateRestoreCallback(s: unknown): void }
    ).formStateRestoreCallback('cherry');
    expect(el.getValue()).toBe('apple');
  });
});
