"use client";

import * as React from "react";
import { PeoplePicker } from "@/components/people/PeoplePicker";
import type { User } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  const [selection, setSelection] = React.useState<User | null>(null);

  return (
    <main className="flex flex-col gap-8">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Internal Tool</p>
        <h1 className="text-3xl font-semibold">People Picker</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Start typing a colleague&apos;s name, title, or office location to look them up directly from the Okta directory.
        </p>
      </header>

      <section className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-subtle">
        <h2 className="text-lg font-medium text-foreground">Search for someone</h2>
        <PeoplePicker value={selection} onChange={setSelection} />
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Selection preview</h3>
        <Card className="space-y-4 p-6">
          {selection ? (
            <div className="space-y-2">
              <div>
                <p className="text-xl font-semibold text-foreground">{selection.displayName}</p>
                <p className="text-sm text-muted-foreground">{selection.title || selection.email}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary">{selection.email}</Badge>
                {selection.officeLocation ? <Badge variant="outline">{selection.officeLocation}</Badge> : null}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No one selected yet.</p>
          )}
        </Card>
      </section>
    </main>
  );
}
