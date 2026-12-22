import { expect, it } from 'vitest';
import { SPANISH_DIAGRAM_MESSAGES } from '@warlockcode/warui-core/diagram/i18n';
import { codeViewMessages } from '../components/code-view/code-view-messages.js';

const catalogs = import.meta.glob<{ es?: object }>(
  '../../../core/src/i18n/{es,messages/*}.ts',
  { eager: true },
);

/** Spellings that are always missing an accent or an ñ in Spanish. */
const UNACCENTED = new RegExp(
  '(?<![\\p{L}{])(' +
    [
      'codigo|linea|lineas|mas|tambien|pagina|paginas|busqueda|explicacion',
      'categoria|mayusculas|expresion|accion|seleccion|minimo|maximo|numero',
      'boton|opcion|informacion|configuracion|cuadricula|contrasena|anadir',
      'todavia|ningun|caracter|tardo|descripcion|ubicacion|navegacion',
      'aplicacion|paginacion|validacion|edicion|ultimo|proximo|reviso',
      'parece valida|no valid[ao]|esta completo|como esta',
    ].join('|') +
    ')(?![\\p{L}}])',
  'iu',
);

const strings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  return value && typeof value === 'object'
    ? Object.values(value).flatMap(strings)
    : [];
};

it('spells the accents of every es catalogue', () => {
  const all = [
    ...Object.values(catalogs).map((module) => module.es),
    SPANISH_DIAGRAM_MESSAGES,
    codeViewMessages('es'),
  ].flatMap(strings);
  expect(all.length).toBeGreaterThan(200);
  expect(all.filter((text) => UNACCENTED.test(text))).toEqual([]);
});
