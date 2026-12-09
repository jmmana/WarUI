const plural = (one: string, other: string) => ({
  type: 'plural' as const,
  argument: 'count',
  variants: { one, other },
});

export const en = {
  kitLoading: 'Loading…',
  kitFailed: 'Something went wrong.',
  kitRetry: 'Retry',
  kitEmpty: 'Nothing to show',
  kitInvalid: 'Some data was not usable.',
  kitAsText: 'Text version',
  kitKeys: 'Keyboard shortcuts',
  kitCounter: '{index} of {count}',
  kitItems: plural('# item', '# items'),
  kitChanged: 'Changed from {from} to {to}',
  kitUnchanged: 'Nothing has changed',
};

export const es = {
  kitLoading: 'Cargando…',
  kitFailed: 'Algo salió mal.',
  kitRetry: 'Reintentar',
  kitEmpty: 'No hay nada que mostrar',
  kitInvalid: 'Algunos datos no se pudieron usar.',
  kitAsText: 'Versión en texto',
  kitKeys: 'Atajos de teclado',
  kitCounter: '{index} de {count}',
  kitItems: plural('# elemento', '# elementos'),
  kitChanged: 'Cambió de {from} a {to}',
  kitUnchanged: 'Nada ha cambiado',
};
