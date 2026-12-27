import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";

import { AppProvider } from "@/app/provider";
import { createAppRouter } from "@/app/router";
import { server } from "@/testing/server";

function routerAt(path: string) {
  return createAppRouter(createMemoryHistory({ initialEntries: [path] }));
}

it("names every page in the browser title, and gives the name back on leaving", async () => {
  server.use(http.all("/api/*", () => new HttpResponse(null, { status: 404 })));
  const paths = Object.keys(routerAt("/").routesByPath);
  const titles = new Set<string>();

  for (const path of [...paths, "/nowhere"]) {
    render(
      <AppProvider>
        <RouterProvider router={routerAt(path.replace("$activityId", "7"))} />
      </AppProvider>,
    );
    await waitFor(
      () => {
        expect(document.title, path).toMatch(/^.+ - makerundev$/);
      },
      { timeout: 5000 },
    );
    titles.add(document.title);
    cleanup();
    expect(document.title, path).toBe("");
  }

  expect(titles.size).toBe(paths.length + 1);
}, 30_000);

it("offers the activity list as a way out of an unknown address, not as the current page", async () => {
  render(
    <AppProvider>
      <RouterProvider router={routerAt("/activities/abc")} />
    </AppProvider>,
  );
  expect(await screen.findByRole("link", { name: "Go to your activities" })).not.toHaveAttribute("aria-current");
});
