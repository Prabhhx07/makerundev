import type * as React from "react";

export function Bar({
  share,
  ...props
}: { share: number } & Omit<React.ComponentProps<"span">, "className" | "style">) {
  return <span className="chart-bar block h-2 bg-primary" style={{ width: `${share * 100}%` }} {...props} />;
}
