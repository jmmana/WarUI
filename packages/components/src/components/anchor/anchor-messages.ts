
export interface WarAnchorMessages {
  navigation: string;
  copy: string;
  copied: string;
  top: string;
  empty: string;
  loading: string;
  error: string;
  retry: string;
  expand: string;
  contents: string;
  current: string;
}

export const EN: WarAnchorMessages = {
  navigation: 'On this page',
  copy: 'Copy link to {label}',
  copied: 'Link copied',
  top: 'Back to top',
  empty: 'No sections',
  loading: 'Loading sections',
  error: 'Sections could not be loaded',
  retry: 'Retry',
  expand: 'Show subsections of {label}',
  contents: 'Contents',
  current: 'Current section: {label}',
};

export const ES: WarAnchorMessages = {
  navigation: 'En esta página',
  copy: 'Copiar enlace a {label}',
  copied: 'Enlace copiado',
  top: 'Volver arriba',
  empty: 'Sin secciones',
  loading: 'Cargando secciones',
  error: 'No se pudieron cargar las secciones',
  retry: 'Reintentar',
  expand: 'Mostrar subsecciones de {label}',
  contents: 'Contenido',
  current: 'Sección actual: {label}',
};
