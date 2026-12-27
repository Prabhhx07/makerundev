import type { ReactNode } from "react";

export function InlineCode({ children }: { children: ReactNode }) {
  return <code className="bg-muted px-1 text-foreground">{children}</code>;
}
