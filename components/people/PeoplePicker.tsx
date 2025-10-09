"use client";

import * as React from "react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { User } from "@/lib/types";

export interface PeoplePickerProps {
  value: User | null;
  onChange: (value: User | null) => void;
  placeholder?: string;
  fetchUrl?: string;
  disabled?: boolean;
}

interface PeopleResponse {
  items: User[];
  nextCursor: string | null;
  error?: string;
}

const DEFAULT_PLACEHOLDER = "Search by name, title, or location...";
const DEBOUNCE_MS = 300;

export function PeoplePicker(props: PeoplePickerProps) {
  const { value, onChange, placeholder = DEFAULT_PLACEHOLDER, fetchUrl = "/api/people", disabled } = props;
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState<string>(value?.displayName ?? "");
  const [items, setItems] = React.useState<User[]>([]);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const requestRef = React.useRef<AbortController | null>(null);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    if (!open) {
      setQuery(value?.displayName ?? "");
    }
  }, [value, open]);

  const abortActiveRequest = React.useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
  }, []);

  const fetchPeople = React.useCallback(
    async (term: string, cursor?: string | null, append = false) => {
      abortActiveRequest();
      const controller = new AbortController();
      requestRef.current = controller;

      setError(null);
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const params = new URLSearchParams({ query: term });
        if (cursor) {
          params.set("cursor", cursor);
        }
        const response = await fetch(`${fetchUrl}?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          const message = await response.text();
          throw new Error(message || `Failed to fetch people (${response.status})`);
        }
        const payload = (await response.json()) as PeopleResponse;
        setItems((prev) => (append ? [...prev, ...payload.items] : payload.items));
        setNextCursor(payload.nextCursor ?? null);
        setError(payload.error ?? null);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        setError(error instanceof Error ? error.message : "Something went wrong");
        if (!append) {
          setItems([]);
          setNextCursor(null);
        }
      } finally {
        if (append) {
          setLoadingMore(false);
        } else {
          setLoading(false);
        }
        if (requestRef.current === controller) {
          requestRef.current = null;
        }
      }
    },
    [abortActiveRequest, fetchUrl]
  );

  React.useEffect(() => {
    if (!open) {
      return;
    }
    const trimmed = query.trim();
    if (!trimmed) {
      setItems([]);
      setNextCursor(null);
      setError(null);
      setLoading(false);
      return;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      void fetchPeople(trimmed);
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      abortActiveRequest();
    };
  }, [abortActiveRequest, fetchPeople, open, query]);

  const handleSelect = React.useCallback(
    (person: User) => {
      onChange(person);
      setOpen(false);
    },
    [onChange]
  );

  const handleClear = React.useCallback(() => {
    onChange(null);
    setItems([]);
    setQuery("");
    setNextCursor(null);
    setError(null);
    setOpen(false);
  }, [onChange, setOpen]);

  const loadMore = React.useCallback(() => {
    const trimmed = query.trim();
    if (!trimmed || !nextCursor) {
      return;
    }
    void fetchPeople(trimmed, nextCursor, true);
  }, [fetchPeople, nextCursor, query]);

  const showEmptyState = !loading && !loadingMore && query.trim().length > 0 && items.length === 0 && !error;

  const renderDisplayLabel = () => {
    if (value) {
      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            {value.avatarUrl ? <AvatarImage src={value.avatarUrl} alt={value.displayName} /> : null}
            <AvatarFallback>{initialsFor(value.displayName)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col text-left">
            <span className="text-sm font-medium text-foreground">{value.displayName}</span>
            <span className="text-xs text-muted-foreground">{value.title || value.email}</span>
          </div>
        </div>
      );
    }

    if (query) {
      return <span className="text-sm text-foreground">{query}</span>;
    }

    return <span className="text-sm text-muted-foreground">{placeholder}</span>;
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex w-full items-stretch gap-2">
        <div className="flex-1">
          <Popover open={open} onOpenChange={(next) => (!disabled ? setOpen(next) : undefined)}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                disabled={disabled}
                className={cn("h-auto min-h-[3rem] w-full justify-between gap-3 px-3 py-2", open && "ring-2 ring-ring")}
                onClick={() => {
                  if (disabled) return;
                  setOpen(true);
                  setTimeout(() => {
                    setQuery(value?.displayName ?? "");
                  }, 0);
                }}
              >
                <span className="flex flex-1 items-center gap-3 truncate">{renderDisplayLabel()}</span>
                <span className="text-xs uppercase tracking-wide text-muted-foreground">Search</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="p-0" align="start">
              <Command shouldFilter={false} className="w-full">
                <CommandInput
                  value={query}
                  onValueChange={setQuery}
                  placeholder={placeholder}
                  autoFocus
                />
                <ScrollArea className="max-h-80">
                  <CommandList className="max-h-none">
                    {loading && (
                      <div className="space-y-2 px-3 py-4">
                        {Array.from({ length: 3 }).map((_, index) => (
                          <div key={index} className="flex items-center gap-3">
                            <Skeleton className="h-10 w-10 rounded-full" />
                            <div className="flex flex-1 flex-col gap-2">
                              <Skeleton className="h-3 w-32" />
                              <Skeleton className="h-3 w-48" />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {error && !loading && (
                      <CommandEmpty>
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-destructive">Unable to fetch people.</p>
                          <p className="text-xs text-muted-foreground">{error}</p>
                        </div>
                      </CommandEmpty>
                    )}
                    {showEmptyState && !error && <CommandEmpty>No matches found.</CommandEmpty>}
                    {items.length > 0 && (
                      <CommandGroup heading="People">
                        {items.slice(0, 50).map((person) => (
                          <CommandItem
                            key={person.id}
                            value={person.id}
                            onSelect={() => handleSelect(person)}
                            className="data-[selected=true]:bg-primary/10 data-[selected=true]:text-foreground"
                          >
                            <Avatar className="h-9 w-9">
                              {person.avatarUrl ? <AvatarImage src={person.avatarUrl} alt={person.displayName} /> : null}
                              <AvatarFallback>{initialsFor(person.displayName)}</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col overflow-hidden">
                              <span className="truncate text-sm font-medium text-foreground">{person.displayName}</span>
                              <span className="truncate text-xs text-muted-foreground">
                                {[person.title, person.officeLocation].filter(Boolean).join(" • ") || person.email}
                              </span>
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                  </CommandList>
                </ScrollArea>
              </Command>
              {nextCursor && (
                <div className="flex items-center justify-between gap-2 border-t border-border bg-muted/40 px-3 py-2">
                  <span className="text-xs text-muted-foreground">Showing {items.length} results</span>
                  <TooltipProvider delayDuration={150}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button size="sm" variant="ghost" onClick={loadMore} disabled={loadingMore}>
                          {loadingMore ? "Loading…" : "Load more"}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Fetch additional matches</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              )}
            </PopoverContent>
          </Popover>
        </div>
        {value && !disabled ? (
          <Button
            type="button"
            variant="ghost"
            className="min-h-[3rem] px-4 text-xs text-muted-foreground hover:text-destructive"
            onClick={handleClear}
          >
            Clear
          </Button>
        ) : null}
      </div>
      {!value && query && !disabled ? (
        <span className="text-xs text-muted-foreground">Press Enter to select or escape to close.</span>
      ) : null}
    </div>
  );
}

function initialsFor(name?: string | null) {
  if (!name) return "?";
  const parts = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) return "?";
  return parts
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}
