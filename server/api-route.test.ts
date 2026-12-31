import { afterAll, describe, expect, it } from "vitest";
import { createApp } from "./_core/index";

const app = createApp();
const server = app.listen(0);
const address = server.address();
if (!address || typeof address === "string") throw new Error("Could not start test server");
const baseUrl = `http://127.0.0.1:${address.port}`;

afterAll(() => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())));

describe("HTTP API and standalone preview routes", () => {
  it("keeps unknown API paths JSON instead of serving the SPA HTML", async () => {
    const response = await fetch(`${baseUrl}/api/not-a-real-route`);
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toMatchObject({ error: "API route not found" });
  });

  it("returns JSON for the team query endpoint", async () => {
    const input = encodeURIComponent(JSON.stringify({ 0: { json: { guestId: "api-route-test-guest" } } }));
    const response = await fetch(`${baseUrl}/api/trpc/team.get?batch=1&input=${input}`);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.text()).not.toMatch(/^\s*<!doctype/i);
  });

  it("serves the tracked single-file build for browser preview", async () => {
    const response = await fetch(`${baseUrl}/standalone.html`);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    const html = await response.text();
    expect(html).toContain('<div id="root"></div>');
    expect(html).toContain("data:image/webp");
  });
});
