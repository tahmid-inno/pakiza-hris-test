import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type FormErrorValue =
  | { message?: string }
  | string
  | null
  | undefined;

export interface FormErrorProps {
  /** Error object (e.g. React Hook Form FieldError) or error message string. */
  error?: FormErrorValue;
  className?: string;
  id?: string;
}


export const FormError = ({ error, className, id }: FormErrorProps) => {
  const message = typeof error === "string" ? error : error?.message;

  if (!message) {
    return null;
  }

  return (
    <p
      id={id}
      role="alert"
      className={cn(
        "flex items-center gap-1.5 px-1 text-xs font-medium text-destructive",
        className
      )}
    >
      <AlertCircle className="size-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
};

export interface FormFieldWrapperProps {
  children: React.ReactNode;
  error?: FormErrorValue;
  className?: string;
  errorClassName?: string;
  errorId?: string;
}


export const FormFieldWrapper = ({
  children,
  error,
  className,
  errorClassName,
  errorId,
}: FormFieldWrapperProps) => {
  return (
    <div className={cn("space-y-2", className)}>
      {children}
      <FormError error={error} className={errorClassName} id={errorId} />
    </div>
  );
};

export default FormError;
