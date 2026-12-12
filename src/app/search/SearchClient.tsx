/* eslint-disable @next/next/no-html-link-for-pages -- Keep static-export navigation as full-page links. */

"use client";

import type Fuse from "fuse.js";
import { useCallback, useEffect, useRef, useState } from "react";

import { SearchBox } from "@/components/search/SearchBox";
import { SearchResults } from "@/components/search/SearchResults";
import {
  createSearchIndex,
  searchIndex,
  type SearchIndexEntry,
} from "@/lib/search";

export function SearchClient() {
  const [query, setQuery] = useState("");
  const [outcome, setOutcome] = useState<{
    query: string;
    results: ReturnType<typeof searchIndex> | null;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const fuseRef = useRef<Fuse<SearchIndexEntry> | null>(null);
  const indexPromiseRef = useRef<Promise<Fuse<SearchIndexEntry>> | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(new URLSearchParams(window.location.search).get("q") ?? "");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const ensureIndex = useCallback(async () => {
    if (fuseRef.current) return fuseRef.current;
    if (indexPromiseRef.current) return indexPromiseRef.current;
    indexPromiseRef.current = (async () => {
      const response = await fetch("/search-index.json");
      if (!response.ok)
        throw new Error(`Search index failed: ${response.status}`);
      const entries = (await response.json()) as SearchIndexEntry[];
      fuseRef.current = createSearchIndex(entries);
      return fuseRef.current;
    })();
    try {
      return await indexPromiseRef.current;
    } finally {
      indexPromiseRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!query.trim()) return;
    let active = true;
    void ensureIndex()
      .then((fuse) => {
        if (active) setOutcome({ query, results: searchIndex(fuse, query) });
      })
      .catch(() => {
        if (active) setOutcome({ query, results: null });
      });
    return () => {
      active = false;
    };
  }, [attempt, ensureIndex, query]);

  const hasQuery = Boolean(query.trim());
  const current = hasQuery && outcome?.query === query ? outcome : null;
  const loading = hasQuery && !current;
  const failed = current?.results === null;
  const results = current?.results ?? [];

  return (
    <>
      <SearchBox
        onChange={(event) => {
          const value = event.target.value;
          setQuery(value);
          const url = new URL(window.location.href);
          if (value) url.searchParams.set("q", value);
          else url.searchParams.delete("q");
          window.history.replaceState(null, "", url);
        }}
        value={query}
      />
      <p aria-live="polite" className="mt-3 text-sm text-[var(--gray-500)]">
        {loading
          ? "טוען את החיפוש…"
          : failed
            ? "לא הצלחנו לטעון את החיפוש."
            : hasQuery
              ? `מוצגים ${results.length.toLocaleString("he-IL")} צעדים`
              : "החיפוש כולל גם כותרות של משימות בתוך הצעדים."}
      </p>
      {failed ? (
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            className="min-h-11 rounded-lg border border-[var(--gray-300)] px-4 font-semibold"
            onClick={() => {
              setOutcome(null);
              setAttempt((value) => value + 1);
            }}
            type="button"
          >
            ניסיון חוזר
          </button>
          <a href="/#categories">עיון בקטגוריות</a>
        </div>
      ) : !loading ? (
        <SearchResults query={query} results={results} />
      ) : null}
    </>
  );
}
