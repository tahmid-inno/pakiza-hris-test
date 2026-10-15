"use client";

import React from "react";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Button } from "@/components/ui/button";
import { Trash2, AlertTriangle } from "lucide-react";

export function ModalsDemo() {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md shadow-lg">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:mr-2">
        Shared Action Modals:
      </p>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        variant="danger"
        title="Delete this item?"
        description="Are you sure you want to delete this item? This action cannot be undone and will permanently erase this record."
        confirmText="Yes, delete"
        cancelText="Cancel"
        onConfirm={async () => {
          // Simulate async deletion
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }}
        trigger={
          <Button
            variant="destructive"
            size="sm"
            className="cursor-pointer gap-1.5"
          >
            <Trash2 className="size-3.5" />
            <span>Delete Item</span>
          </Button>
        }
      />

      {/* Warning Modal */}
      <ConfirmModal
        variant="warning"
        title="Discard unsaved changes?"
        description="You have unsaved changes in your document. Navigating away will discard all recent updates."
        confirmText="Yes, discard"
        cancelText="Keep editing"
        onConfirm={() => {
          console.log("Changes discarded");
        }}
        trigger={
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer gap-1.5 border-border/70 text-foreground hover:bg-muted"
          >
            <AlertTriangle className="size-3.5 text-amber-500" />
            <span>Warning Modal</span>
          </Button>
        }
      />
    </div>
  );
}

export default ModalsDemo;
