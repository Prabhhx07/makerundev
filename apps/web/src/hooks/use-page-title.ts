import { useEffect } from "react";

export function usePageTitle(page: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = `${page} - makerundev`;
    return () => {
      document.title = previous;
    };
  }, [page]);
}
