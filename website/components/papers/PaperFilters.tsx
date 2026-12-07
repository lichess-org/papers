import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react/ssr';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import KeyboardKey from '~/components/KeyboardKey';
import { usePaperSearch } from '~/context/PaperSearchContext';
import { FOCUS_ACTIVE_CLASSES, LINK_HOVER_CLASSES } from '~/lib/style';
import { formatPaperType, tw } from '~/lib/utils';

import FilterSelect from './FilterSelect';

export default function PaperFilters() {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [pointerFocusedSearch, setPointerFocusedSearch] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const shortcutModifier = useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad|iPod/.test(navigator.platform) ? 'Cmd' : 'Ctrl'),
    () => ''
  );
  const {
    query,
    setQuery,
    typeFilter,
    setTypeFilter,
    yearFilter,
    setYearFilter,
    sortOrder,
    setSortOrder,
    types,
    years,
    papers,
    totalCount,
    isLoading,
    loadError,
    hasFilters,
    clearFilters,
  } = usePaperSearch();

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }

    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  function clearSearch() {
    setQuery('');
    searchInputRef.current?.focus();
  }

  return (
    <>
      <search
        className={tw(
          'grid grid-cols-[minmax(240px,1fr)_174px_142px_150px] gap-2',
          'max-lg:grid-cols-3',
          'max-sm:grid-cols-2 max-sm:gap-2'
        )}>
        <div className="group relative min-w-0 max-lg:col-span-full">
          <span
            className="text-muted group-focus-within:text-pencil pointer-events-none absolute top-3.5 left-3.5 z-1 transition-colors"
            aria-hidden="true">
            <MagnifyingGlassIcon size={18} />
          </span>
          <label htmlFor="paper-search" className="sr-only">
            Search papers
          </label>
          <input
            className={tw(
              'bg-paper-raised text-ink caret-pencil border-rule h-11.5 w-full rounded-sm border py-0 pr-12 pl-10.5 text-sm shadow-2xs',
              'placeholder:text-muted placeholder:opacity-80',
              'hover:border-pencil/50',
              'max-sm:h-11 max-sm:text-xs',
              pointerFocusedSearch ? 'outline-none' : FOCUS_ACTIVE_CLASSES
            )}
            id="paper-search"
            ref={searchInputRef}
            autoComplete="off"
            type="text"
            value={query}
            aria-keyshortcuts="Control+K Meta+K Escape"
            onFocus={() => setIsSearchFocused(true)}
            onPointerDown={() => setPointerFocusedSearch(true)}
            onBlur={() => {
              setIsSearchFocused(false);
              setPointerFocusedSearch(false);
            }}
            onChange={event => setQuery(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Escape') {
                event.preventDefault();
                if (query) {
                  clearSearch();
                } else {
                  searchInputRef.current?.blur();
                }
              }
            }}
            placeholder="Search title, author, keyword…"
          />
          {!isSearchFocused && shortcutModifier && (
            <span className="text-muted pointer-events-none absolute top-3.5 right-3.5 z-1 inline-flex items-center gap-1 font-mono text-[10px] select-none max-sm:hidden">
              <KeyboardKey>{shortcutModifier}</KeyboardKey>
              <span aria-hidden="true" className="mb-px opacity-50">
                +
              </span>
              <KeyboardKey>K</KeyboardKey>
            </span>
          )}
          {isSearchFocused && (
            <span className="text-muted pointer-events-none absolute top-3.5 right-3.5 z-1 hidden items-center gap-1 font-mono text-[10px] select-none max-sm:right-12.5 sm:inline-flex">
              <KeyboardKey>Esc</KeyboardKey>
            </span>
          )}
          {query && (
            <button
              className={tw(
                'text-muted absolute top-0 right-0 inline-flex h-11.5 w-11.5 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent',
                'max-sm:h-11 max-sm:w-11',
                'sm:hidden',
                'hover:text-pencil',
                FOCUS_ACTIVE_CLASSES,
                'focus-visible:outline-offset-[-5px]'
              )}
              type="button"
              aria-label="Clear search"
              onClick={clearSearch}>
              <XIcon size={18} aria-hidden="true" />
            </button>
          )}
        </div>
        <FilterSelect
          label="Filter by publication type"
          value={typeFilter}
          onChange={setTypeFilter}
          className="max-sm:col-span-full"
          options={[
            { value: '', label: 'All paper types' },
            ...types.map(type => ({
              value: type,
              label: formatPaperType(type),
            })),
          ]}
        />
        <FilterSelect
          label="Filter by year"
          value={yearFilter}
          onChange={setYearFilter}
          options={[{ value: '', label: 'Any year' }, ...years.map(year => ({ value: year, label: year }))]}
        />
        <FilterSelect
          label="Sort papers"
          value={sortOrder}
          onChange={setSortOrder}
          options={[
            { value: 'newest', label: 'Newest first' },
            { value: 'oldest', label: 'Oldest first' },
            { value: 'title', label: 'Title A–Z' },
          ]}
        />
      </search>
      <div className="flex min-h-12 items-center justify-between pb-1">
        <p className="text-muted m-0 text-xs font-semibold tabular-nums" role="status" aria-live="polite">
          {isLoading
            ? 'Loading papers...'
            : loadError
              ? 'Paper list unavailable'
              : `${papers.length} ${papers.length === 1 ? 'paper' : 'papers'}${hasFilters ? ` of ${totalCount}` : ''}`}
        </p>
        {hasFilters && (
          <button
            className={tw(
              'text-pencil flex cursor-pointer items-center gap-0.5 rounded-sm border-0 bg-transparent py-2 text-xs font-semibold',
              LINK_HOVER_CLASSES
            )}
            type="button"
            onClick={() => {
              clearFilters();
              searchInputRef.current?.focus();
            }}>
            <XIcon size={14} aria-hidden="true" className="mt-px opacity-80" />
            Clear filters
          </button>
        )}
      </div>
    </>
  );
}
