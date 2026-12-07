import { DEFAULT_SORT, type SortOption } from "./sort";

/** Everything the list URL can say: the search text, the sort and the page number. */
export type ListParams = {
  query: string;
  sort: SortOption;
  page: number;
  // Optional so the callers that don't know about types yet keep working. No types
  // (missing or empty) means no type filter.
  types?: string[];
};

/**
 * The URL of the list page for these parameters, leaving out anything that
 * equals its default (no query, the default sort, no types, page 1), so the
 * plain list is just "/pokemon". This is the only place that builds list URLs,
 * so the pagination buttons, the sortable headers, the search box and the sort
 * dropdown stay consistent with each other.
 */
export function listHref(params: ListParams): string {
  const search = new URLSearchParams();
  if (params.query !== "") search.set("q", params.query);
  if (params.sort !== DEFAULT_SORT) search.set("sort", params.sort);
  // One "type" parameter per picked type ("?type=water&type=bug"): URLSearchParams
  // handles repeated names itself, where a comma-separated list would get escaped.
  for (const type of params.types ?? []) search.append("type", type);
  if (params.page > 1) search.set("page", params.page.toString());

  return search.size > 0 ? `/pokemon?${search.toString()}` : "/pokemon";
}
