import {
  GraphQLAdapter,
  type GraphQLAdapterOptions,
} from '@warlockcode/warui-core/listbox/graphql-adapter';
import {
  ODataAdapter,
  type ODataAdapterOptions,
} from '@warlockcode/warui-core/listbox/odata-adapter';
import { RestAdapter, type RestAdapterOptions } from '@warlockcode/warui-core/listbox/rest-adapter';
import { type DataAdapter } from '@warlockcode/warui-core/listbox/adapter';

/** A REST adapter for `adapter`: query/paging parameters, `itemsPath`, `totalPath`, `resolveUrl`. */
export function autoCompleteRestAdapter<T = unknown>(
  options: RestAdapterOptions,
): DataAdapter<T> {
  return new RestAdapter<T>(options);
}

/** An OData adapter for `adapter`: `$filter` template, `$select`, `$orderby`, `$count`. */
export function autoCompleteODataAdapter<T = unknown>(
  options: ODataAdapterOptions,
): DataAdapter<T> {
  return new ODataAdapter<T>(options);
}

/** A GraphQL adapter for `adapter`: a document, variables and the items path. */
export function autoCompleteGraphQLAdapter<T = unknown>(
  options: GraphQLAdapterOptions,
): DataAdapter<T> {
  return new GraphQLAdapter<T>(options);
}
