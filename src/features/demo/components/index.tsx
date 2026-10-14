import React from "react";
import { DemoCard } from "./DemoCard";
import { Layers, Sparkles, Box } from "lucide-react";

export default function DemoPage() {
  return (
    <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          Feature Module Demo
        </h2>
        <p className="text-xs text-muted-foreground">
          Reference layout demonstrating modular feature architecture with subcomponents.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <DemoCard
          title="Component Modularity"
          description="Feature components are isolated inside the feature's components folder."
          badge="Architecture"
          icon={<Layers className="size-4" />}
        />
        <DemoCard
          title="Root Entrypoint"
          description="index.tsx acts as the primary root component exported directly to routes."
          badge="Conventions"
          icon={<Box className="size-4" />}
        />
        <DemoCard
          title="Domain Driven"
          description="Keeps state, hooks, types, schemas, and UI co-located within the domain."
          badge="Standard"
          icon={<Sparkles className="size-4" />}
        />
      </div>
    </section>
  );
}
