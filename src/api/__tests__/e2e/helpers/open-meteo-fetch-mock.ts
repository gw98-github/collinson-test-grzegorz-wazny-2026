import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { vi } from "vitest";

const fixturesDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../fixtures",
);

export type OpenMeteoFetchMockOptions = {
  forecastHttpStatus?: number;
};

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") {
    return input;
  }
  if (input instanceof URL) {
    return input.href;
  }
  return input.url;
}

function jsonFixture(name: string): string {
  return readFileSync(path.join(fixturesDir, name), "utf8");
}

export function installOpenMeteoFetchMock(
  options: OpenMeteoFetchMockOptions = {},
): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
    const url = requestUrl(input);
    if (url.includes("geocoding-api.open-meteo.com")) {
      return new Response(jsonFixture("geocoding-warsaw.json"), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (url.includes("api.open-meteo.com")) {
      const status = options.forecastHttpStatus ?? 200;
      if (status !== 200) {
        return new Response(JSON.stringify({ reason: "upstream down" }), {
          status,
          statusText: "Bad Gateway",
          headers: { "content-type": "application/json" },
        });
      }
      return new Response(jsonFixture("forecast-seven-days.json"), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    return new Response("unmocked url", { status: 404 });
  });

  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

export function restoreFetchMock(): void {
  vi.unstubAllGlobals();
}