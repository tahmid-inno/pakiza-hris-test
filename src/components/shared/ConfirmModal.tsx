"use client";

import * as React from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  Trash2,
  Info,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ConfirmVariant = "danger" | "warning" | "info" | "default";

export interface ConfirmModalProps {
  /**
   * Controlled open state.
   */
  open?: boolean;
  /**
   * Callback fired when open state changes.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Trigger element when used in uncontrolled mode.
   */
  trigger?: React.ReactNode;
  /**
   * Dialog title heading.
   * @default "Are you sure?"
   */
  title?: React.ReactNode;
  /**
   * Dialog description explanation.
   * @default "This action cannot be undone. Are you sure you want to proceed?"
   */
  description?: React.ReactNode;
  /**
   * Visual preset variant determining iconography and default confirm button styles.
   * - "danger": Red destructive icon badge & destructive confirm button.
   * - "warning": Amber warning icon badge & warning confirm button.
   * - "info": Primary info icon badge & default confirm button.
   * - "default": Neutral confirmation styling.
   * @default "danger"
   */
  variant?: ConfirmVariant;
  /**
   * Label for the confirmation action button.
   * @default "Delete" if variant === "danger", else "Confirm"
   */
  confirmText?: string;
  /**
   * Label for the cancel button.
   * @default "Cancel"
   */
  cancelText?: string;
  /**
   * Explicit override for the confirm button variant style.
   */
  confirmVariant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost";
  /**
   * Callback fired when user confirms the action.
   * Can be synchronous or return a Promise for automatic loading state.
   */
  onConfirm?: () => void | Promise<void>;
  /**
   * Callback fired when user cancels or dismisses the dialog.
   */
  onCancel?: () => void;
  /**
   * Whether an async action is currently pending.
   * Disables controls and displays a loading spinner on the confirm button.
   * @default false
   */
  isLoading?: boolean;
  /**
   * Custom text displayed on confirm button while loading.
   */
  loadingText?: string;
  /**
   * Custom icon override for the modal header badge.
   */
  icon?: React.ReactNode;
  /**
   * If true, suppresses the icon badge entirely.
   * @default false
   */
  hideIcon?: boolean;
  /**
   * Additional custom CSS classes for the dialog content wrapper.
   */
  className?: string;
  /**
   * Optional custom children to render inside the dialog body (e.g. preview item details, caution notes).
   */
  children?: React.ReactNode;
}

interface VariantPreset {
  icon: React.ReactNode;
  badgeClass: string;
  defaultConfirmText: string;
  defaultConfirmVariant:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost";
}

const VARIANT_PRESETS: Record<ConfirmVariant, VariantPreset> = {
  danger: {
    icon: <Trash2 className="size-6 text-destructive" />,
    badgeClass: "bg-destructive/10 text-destructive ring-1 ring-destructive/20",
    defaultConfirmText: "Delete",
    defaultConfirmVariant: "destructive",
  },
  warning: {
    icon: (
      <AlertTriangle className="size-6 text-amber-600 dark:text-amber-400" />
    ),
    badgeClass:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/20",
    defaultConfirmText: "Continue",
    defaultConfirmVariant: "default",
  },
  info: {
    icon: <Info className="size-6 text-primary" />,
    badgeClass: "bg-primary/10 text-primary ring-1 ring-primary/20",
    defaultConfirmText: "Confirm",
    defaultConfirmVariant: "default",
  },
  default: {
    icon: <AlertCircle className="size-6 text-foreground" />,
    badgeClass: "bg-muted text-foreground ring-1 ring-border/80",
    defaultConfirmText: "Confirm",
    defaultConfirmVariant: "default",
  },
};

export function ConfirmModal({
  open,
  onOpenChange,
  trigger,
  title = "Are you sure?",
  description = "This action cannot be undone. Are you sure you want to proceed?",
  variant = "danger",
  confirmText,
  cancelText = "Cancel",
  confirmVariant,
  onConfirm,
  onCancel,
  isLoading = false,
  loadingText,
  icon,
  hideIcon = false,
  className,
  children,
}: ConfirmModalProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const [internalLoading, setInternalLoading] = React.useState(false);

  const isControlled = open !== undefined;
  const currentOpen = isControlled ? open : internalOpen;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };

  const loading = isLoading || internalLoading;

  const preset = VARIANT_PRESETS[variant] || VARIANT_PRESETS.danger;
  const resolvedConfirmVariant = confirmVariant || preset.defaultConfirmVariant;

  const handleConfirm = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (loading) return;

    try {
      if (onConfirm) {
        const result = onConfirm();
        if (result instanceof Promise) {
          setInternalLoading(true);
          await result;
        }
      }
      handleOpenChange(false);
    } finally {
      setInternalLoading(false);
    }
  };

  const handleCancel = (e: React.MouseEvent) => {
    if (loading) {
      e.preventDefault();
      return;
    }
    onCancel?.();
    handleOpenChange(false);
  };

  return (
    <AlertDialog open={currentOpen} onOpenChange={handleOpenChange}>
      {trigger && (
        <AlertDialogTrigger
          render={
            React.isValidElement(trigger) ? (
              trigger
            ) : (
              <Button variant="outline">{trigger}</Button>
            )
          }
        />
      )}

      <AlertDialogContent
        className={cn(
          "w-[calc(100%-2rem)] max-w-md p-6 gap-6 rounded-2xl ring-0 bg-popover text-popover-foreground shadow-2xl backdrop-blur-md outline-none",
          className,
        )}
      >
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
          {!hideIcon && (
            <div
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-xs transition-transform",
                preset.badgeClass,
              )}
              aria-hidden="true"
            >
              {icon || preset.icon}
            </div>
          )}

          <div className="flex flex-col gap-1.5 min-w-0 flex-1">
            <AlertDialogTitle className="text-lg font-semibold tracking-tight text-foreground">
              {title}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </AlertDialogDescription>

            {children && (
              <div className="mt-3 text-sm text-foreground">{children}</div>
            )}
          </div>
        </div>

        <AlertDialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <AlertDialogCancel
            disabled={loading}
            onClick={handleCancel}
            className="cursor-pointer border-border/70 text-foreground hover:bg-muted"
          >
            {cancelText}
          </AlertDialogCancel>

          <Button
            type="button"
            variant={resolvedConfirmVariant}
            disabled={loading}
            onClick={handleConfirm}
            className={cn(
              "cursor-pointer font-medium min-w-22 shadow-xs transition-colors",
              variant === "danger" &&
                resolvedConfirmVariant === "destructive" &&
                "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:scale-[0.98]",
              variant === "warning" &&
                resolvedConfirmVariant === "default" &&
                "bg-amber-600 text-white hover:bg-amber-700 active:scale-[0.98] dark:bg-amber-600 dark:text-white dark:hover:bg-amber-500",
            )}
          >
            {loading ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="size-4 animate-spin" />
                <span>
                  {loadingText ||
                    (variant === "danger" ? "Deleting..." : "Processing...")}
                </span>
              </span>
            ) : (
              confirmText || preset.defaultConfirmText
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default ConfirmModal;
