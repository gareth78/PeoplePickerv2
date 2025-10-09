"use client";

import * as React from "react";
import type { User } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface SampleClientProps {
  task: string;
}

export default function SampleClient({ task }: SampleClientProps) {
  const [items, setItems] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const loadSample = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/people/sample");
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Sample request failed (${response.status})`);
      }
      const payload = (await response.json()) as { items: User[] };
      setItems(payload.items);
    } catch (error) {
      setItems([]);
      setError(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadSample();
  }, [loadSample]);

  return (
    <main className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Developer Tools</p>
        <h1 className="text-2xl font-semibold">Sample Okta Response</h1>
        <p className="text-sm text-muted-foreground">
          Task: <span className="font-medium text-foreground">{task}</span>
        </p>
      </header>

      <Card className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Latest sample payload</p>
          <Button onClick={loadSample} disabled={loading} size="sm">
            {loading ? "Refreshing…" : "Refresh"}
          </Button>
        </div>
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-10/12" />
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : (
          <pre className="max-h-[360px] overflow-auto rounded-lg bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
            {items.length ? JSON.stringify(items, null, 2) : "No data"}
          </pre>
        )}
      </Card>
    </main>
  );
}
