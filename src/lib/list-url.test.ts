import { describe, expect, it } from "vitest";
import { listHref } from "./list-url";

describe("listHref", () => {
  it.each([
    ["", "number", 1, "/pokemon"],
    ["", "number", 2, "/pokemon?page=2"],
    ["pika", "number", 1, "/pokemon?q=pika"],
    ["mr. mime", "number", 1, "/pokemon?q=mr.+mime"],
    ["a", "name", 3, "/pokemon?q=a&sort=name&page=3"],
    ["", "name-desc", 1, "/pokemon?sort=name-desc"],
  ] as const)("%j / %s / %i -> %s", (query, sort, page, expected) => {
    expect(listHref({ query, sort, page })).toBe(expected);
  });
});

describe("listHref with types", () => {
  it("adds one type parameter per picked type, in the order given", () => {
    expect(
      listHref({ query: "", sort: "number", page: 1, types: ["water", "bug"] }),
    ).toBe("/pokemon?type=water&type=bug");
  });

  it("leaves out an empty list of types", () => {
    expect(listHref({ query: "", sort: "number", page: 1, types: [] })).toBe(
      "/pokemon",
    );
  });

  it("puts the types between the sort and the page", () => {
    expect(
      listHref({ query: "a", sort: "name", page: 3, types: ["fire"] }),
    ).toBe("/pokemon?q=a&sort=name&type=fire&page=3");
  });
});
