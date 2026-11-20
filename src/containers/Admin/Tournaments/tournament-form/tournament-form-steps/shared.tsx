import type { ReactNode } from "react";

import { labelClass } from "@/containers/Admin/Teams/styles";
import { cn } from "@/utils/cn";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

export function Field({
  id,
  label,
  error,
  hint,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>

      {children}

      {error ? (
        <p className="mt-1 text-xs text-zs-coral">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-zs-muted">{hint}</p>
      ) : null}
    </div>
  );
}

interface FormGridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3;
  className?: string;
}

export function FormGrid({ children, columns = 2, className }: FormGridProps) {
  const columnClass = {
    1: "sm:grid-cols-1",
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
  }[columns];

  return (
    <div
      className={cn(
        "grid content-start items-start gap-4",
        columnClass,
        className,
      )}
    >
      {children}
    </div>
  );
}
