import type { ReactNode } from "react";

import { PAGE_WIDTH } from "@/components/layouts/page-width";
import { usePageTitle } from "@/hooks/use-page-title";

export function Page({ children }: { children: ReactNode }) {
  return <div className={`${PAGE_WIDTH} py-[var(--section)]`}>{children}</div>;
}

export function SectionHeading({ children }: { children: ReactNode }) {
  return <h2 className="section-title">{children}</h2>;
}

export function PageHeading({ children, aside }: { children: string; aside?: ReactNode }) {
  usePageTitle(children);
  return (
    <div className="mb-6 flex items-baseline justify-between gap-4">
      <h1 className="min-w-0 text-3xl leading-tight font-semibold tracking-tight text-balance wrap-anywhere sm:text-[2rem]">
        {children}
      </h1>
      {aside}
    </div>
  );
}
