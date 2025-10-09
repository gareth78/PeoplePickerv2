"use client";

import * as React from "react";
import type { ApiHealth } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HealthClientProps {
  task: string;
  buildInfo: {
    node: string;
    env?: string;
  };
}

export default function HealthClient({ task, buildInfo }: HealthClientProps) {
  const [result, setResult] = React.useState<ApiHealth | null>(null);
  const [latency, setLatency] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const runCheck = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    const started = performance.now();
    try {
      const response = await fetch("/api/health");
      const elapsed = performance.now() - started;
      setLatency(elapsed);
      if (!response.ok) {
        throw new Error(`Health check failed (${response.status})`);
      }
      const payload = (await response.json()) as ApiHealth;
      setResult({ ...payload, ms: elapsed });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unknown error");
      setResult(null);
      setLatency(performance.now() - started);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void runCheck();
  }, [runCheck]);

  return (
    <main className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Diagnostics</p>
        <h1 className="text-2xl font-semibold">Application Health</h1>
        <p className="text-sm text-muted-foreground">
          Task: <span className="font-medium text-foreground">{task}</span>
        </p>
      </header>

      <Card className="space-y-4 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={result?.ok ? "secondary" : "outline"}>
            {result?.ok ? "Healthy" : "Needs Attention"}
          </Badge>
          <span className="text-sm text-muted-foreground">Status: {result?.status ?? "–"}</span>
          <span className="text-sm text-muted-foreground">
            Latency: {latency ? `${latency.toFixed(0)} ms` : "–"}
          </span>
        </div>
        <div className="grid gap-2 text-sm text-muted-foreground">
          <p>Last checked: {result?.ts ? new Date(result.ts).toLocaleString() : "–"}</p>
          <p>Node version: {buildInfo.node}</p>
          <p>Environment: {buildInfo.env ?? "unknown"}</p>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>
        <Button onClick={runCheck} disabled={loading} className={cn("w-fit", loading && "opacity-80")}> 
          {loading ? "Checking…" : "Re-run check"}
        </Button>
      </Card>
    </main>
  );
}
