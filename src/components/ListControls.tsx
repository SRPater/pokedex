"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { formatSlug } from "@/lib/display";
import { listHref } from "@/lib/list-url";
import {
  parseSort,
  SORT_LABELS,
  SORT_OPTIONS,
  type SortOption,
} from "@/lib/sort";

// Shared by the field and the dropdowns, so the two look the same.
const FIELD_STYLES =
  "rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-gray-400 px-4 py-2 dark:border-gray-700 dark:bg-[#0a0a0a] dark:focus:ring-gray-500";

/**
 * Search field, sort dropdown and two type dropdowns above the list. All of them
 * write to the URL (?q=, ?sort= and ?type=), keep each other's values and start on
 * page 1. Typing waits for a pause before it changes the URL; choosing a sort or a
 * type does it at once. The text, the sort and the types are local state, so they
 * are never overwritten while you use them; they only follow the URL when it changed
 * for another reason (back button, "Show all Pokémon").
 */
export default function ListControls({
  initialQuery,
  initialSort,
  initialTypes,
  typeNames,
}: {
  initialQuery: string;
  initialSort: SortOption;
  initialTypes: string[];
  // All the types to pick from. The page passes them in, so this client component
  // doesn't have to import pokeapi.ts (and with it all the fetching code).
  typeNames: string[];
}) {
  const [text, setText] = useState(initialQuery);
  const [sort, setSort] = useState(initialSort);
  const [types, setTypes] = useState(initialTypes);
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The query and sort this copmonent last put in the URL itself: it tells our
  // own URL changes from external ones, and it's the sort a delayed search uses.
  const lastPushed = useRef({
    query: initialQuery,
    sort: initialSort,
    types: initialTypes,
  });

  useEffect(() => {
    const last = lastPushed.current;
    // The types are compared by content, because the page hands over a new array on
    // every render.
    if (
      initialQuery !== last.query ||
      initialSort !== last.sort ||
      initialTypes.join(",") !== last.types.join(",")
    ) {
      // External change: drop any pending search of ours, and show the new values.
      clearTimeout(timer.current);
      lastPushed.current = {
        query: initialQuery,
        sort: initialSort,
        types: initialTypes,
      };
      setText(initialQuery);
      setSort(initialSort);
      setTypes(initialTypes);
    }
  }, [initialQuery, initialSort, initialTypes]);

  function navigate(query: string, newSort: SortOption, newTypes: string[]) {
    clearTimeout(timer.current);
    lastPushed.current = { query, sort: newSort, types: newTypes };
    // replace, not push: otherwise the back button would step through every
    // search. A new search or sort starts on page 1, so the page number is dropped.
    router.replace(
      listHref({ query, sort: newSort, types: newTypes, page: 1 }),
    );
  }

  function handleChange(value: string) {
    setText(value);

    // Wait until the visitor pauses before changing the URL: each new keystroke
    // cancels the previous timer. The sort and types are read when the timer fires,
    // so a sort or type chosen in the meantime is kept.
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const last = lastPushed.current;
      navigate(value.trim(), last.sort, last.types);
    }, 300);
  }

  function handleSort(value: string) {
    const newSort = parseSort(value);
    setSort(newSort);
    // Uses the text as typed so far, and cancels a search that was still waiting.
    navigate(text.trim(), newSort, types);
  }

  // `index` is the dropdown: 0 for the first type, 1 for the second. Choosing "Any
  // type" removes that type, so the one that is left moves up to the first dropdown.
  // That keeps the dropdowns the same as after a reload, when the URL has just a list.
  function handleType(index: number, value: string) {
    const newTypes = [...types];
    if (value === "") newTypes.splice(index, 1);
    else newTypes[index] = value;

    setTypes(newTypes);
    navigate(text.trim(), sort, newTypes);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <input
            type="search"
            value={text}
            onChange={(event) => handleChange(event.target.value)}
            placeholder="Search Pokémon"
            aria-label="Search Pokémon"
            className={`${FIELD_STYLES} w-full pr-12 placeholder:text-gray-500`}
          />
          {/* Decorative: the input has its own aria-label, so screen readers skip this.
          pointer-events-none lets clicks go through to the input underneath. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="16.5" y1="16.5" x2="21" y2="21" />
          </svg>
        </div>
        <select
          value={sort}
          onChange={(event) => handleSort(event.target.value)}
          aria-label="Sort by"
          className={`${FIELD_STYLES} cursor-pointer`}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {SORT_LABELS[option]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        {[0, 1].map((index) => (
          <select
            key={index}
            value={types[index] ?? ""}
            onChange={(event) => handleType(index, event.target.value)}
            // A second type only makes sense after a first one.
            disabled={index === 1 && types.length === 0}
            aria-label={index === 0 ? "First type" : "Second type"}
            className={`${FIELD_STYLES} cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1`}
          >
            <option value="">{index === 0 ? "Any type" : "No second type"}</option>
            {typeNames.map((name) => (
              // The type picked in the other dropdown can't be picked again here.
              <option key={name} value={name} disabled={name === types[1 - index]}>
                {formatSlug(name)}
              </option>
            ))}
          </select>
        ))}
      </div>
    </div>
  );
}
