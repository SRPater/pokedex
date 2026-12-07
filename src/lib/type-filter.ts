import { getIdFromUrl, TYPE_NAMES } from "./pokeapi";

/**
 * The items whose species ID is in every one of the given ID sets, in their original
 * order. Each set holds the Pokémon IDs of one picked type, so with Water and Bug a
 * species has to be in both. Slots play no part: the type pages list a form once per
 * type, so Surskit (Bug/Water) and Dewpider (Water/Bug) are in both sets, and only the
 * IDs are compared. IDs of other forms (Megas and so on, above the species count) are
 * in the sets too, but never equal a species ID, so they do no harm. No sets means no
 * type was picked, so everything stays.
 */
export function filterByTypes<T extends { url: string }>(
  items: T[],
  typeIds: Set<number>[],
): T[] {
  // `every` on an empy list is true, so this would keep everything anyway; the early
  // return only makes that intent visible.
  if (typeIds.length === 0) return items;

  return items.filter((item) => {
    // A species' ID is the end of its URL, and (checked on Meowstic, Deoxys and
    // Wormadam) the same as the ID of its default form, which is what the type pages list.
    const id = getIdFromUrl(item.url);
    return typeIds.every((ids) => ids.has(id));
  });
}

/** A Pokémon has at most two types, so picking more makes no sense. */
export const MAX_TYPES = 2;

/**
 * The picked types from the URL's `type` parameters. Next gives a string for one
 * parameter, an array for several and undefined for none. The URL can be typed by hand
 * or come from an old link, so unknown names (and "stellar", which TYPE_NAMES leaves
 * out on purpose) and repeats are dropped, and only the first two are kept.
 */
export function parseTypes(value: string | string[] | undefined): string[] {
  const names = typeof value === "string" ? [value] : (value ?? []);

  // A Set drops repeats and keeps the order the names came in. Unknown names go before
  // the slice, so they don't take up one of the two places.
  const valid = [... new Set(names)].filter((name) => TYPE_NAMES.includes(name));
  return valid.slice(0, MAX_TYPES);
}
