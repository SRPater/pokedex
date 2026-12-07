import { describe, it, expect } from "vitest";

import { filterByTypes, parseTypes } from "./type-filter";

// A species as the list gives it: a name and a URL that ends in the species ID.
const species = (name: string, id: number) => ({
  name,
  url: `https://pokeapi.co/api/v2/pokemon-species/${id}`,
});

// Real IDs, in Pokédex order, as the list has them.
const items = [
  species("squirtle", 7),
  species("caterpie", 10),
  species("surskit", 283),
  species("masquerain", 284),
  species("dewpider", 751),
  species("araquanid", 752),
  species("wimpod", 767),
  species("golisopod", 768),
];

// Trimmed down from type/water and type/bug. Both ahve 10000-ish form IDs too, which
// must not match anything.
const water = new Set([7, 283, 751, 752, 767, 768, 10080]);
const bug = new Set([10, 283, 284, 751, 752, 767, 768, 10320]);

const names = (list: { name: string }[]) => list.map((i) => i.name);

describe("filterByTypes", () => {
  it("keeps everything when no type is picked", () => {
    expect(filterByTypes(items, [])).toEqual(items);
  });

  it("keeps the species of one type", () => {
    expect(names(filterByTypes(items, [bug]))).toEqual([
      "caterpie",
      "surskit",
      "masquerain",
      "dewpider",
      "araquanid",
      "wimpod",
      "golisopod",
    ]);
  });

  it("keeps only the species that have both types, whatever the slot", () => {
    // Surskit is Bug/Water and Dewpider Water/Bug; both must be found.
    expect(names(filterByTypes(items, [water, bug]))).toEqual([
      "surskit",
      "dewpider",
      "araquanid",
      "wimpod",
      "golisopod",
    ]);
  });

  it("gives the same result whichever type is picked first", () => {
    expect(filterByTypes(items, [bug, water])).toEqual(
      filterByTypes(items, [water, bug]),
    );
  });

  it("gives nothing when no species has all the types", () => {
    expect(filterByTypes(items, [new Set([10080]), bug])).toEqual([]);
  });
});

describe("parseTypes", () => {
  it("gives no types when the parameter is missing", () => {
    expect(parseTypes(undefined)).toEqual([]);
  });

  it("accepts a single parameter", () => {
    expect(parseTypes("water")).toEqual(["water"]);
  });

  it("keeps several in the order given", () => {
    expect(parseTypes(["water", "bug"])).toEqual(["water", "bug"]);
  });

  it("drops unknown names", () => {
    expect(parseTypes(["nonsense", "bug"])).toEqual(["bug"]);
    expect(parseTypes("stellar")).toEqual([]);
  });

  it("drops repeats", () => {
    expect(parseTypes(["water", "water", "bug"])).toEqual(["water", "bug"]);
  });

  it("keeps only the first two", () => {
    expect(parseTypes(["fire", "water", "bug"])).toEqual(["fire", "water"]);
  });
});
