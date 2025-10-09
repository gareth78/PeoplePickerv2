"use client";

import * as React from "react";
import type { ApiHealth } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface PingClientProps {
  task: string;
}

export default function OktaPingClient({ task }: PingClientProps) {
  const [result, setResult] = React.useState<ApiHealth | null>(null);
  const [latency, setLatency] = React.useState<number | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const runPing = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    const started = performance.now();
    try {
      const response = await fetch("/api/okta/ping");
      const elapsed = performance.now() - started;
      setLatency(elapsed);
      const payload = (await response.json()) as ApiHealth;
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || `Okta ping failed (${response.status})`);
      }
      setResult({ ...payload, ms: elapsed });
    } catch (error) {
      setResult(null);
      setError(error instanceof Error ? error.message : "Unknown error");
      setLatency(performance.now() - started);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void runPing();
  }, [runPing]);

  return (
    <main className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Diagnostics</p>
        <h1 className="text-2xl font-semibold">Okta Connectivity</h1>
        <p className="text-sm text-muted-foreground">
          Task: <span className="font-medium text-foreground">{task}</span>
        </p>
      </header>

      <Card className="space-y-4 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={result?.ok ? "secondary" : "outline"}>{result?.ok ? "Reachable" : "Unreachable"}</Badge>
          <span className="text-sm text-muted-foreground">Status: {result?.status ?? "–"}</span>
          <span className="text-sm text-muted-foreground">
            Latency: {latency ? `${latency.toFixed(0)} ms` : "–"}
          </span>
        </div>
        <div className="grid gap-2 text-sm text-muted-foreground">
          <p>Last ping: {result?.ts ? new Date(result.ts).toLocaleString() : "–"}</p>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>
        <Button onClick={runPing} disabled={loading} className="w-fit">
          {loading ? "Pinging…" : "Ping Okta"}
        </Button>
      </Card>
    </main>
  );
}
