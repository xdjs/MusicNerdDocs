import { describe, expect, it } from "vitest";
import spec from "../content/source/api-reference/openapi/artist-stories.json";
import { buildPlaygroundRequest } from "@/lib/docs/playground/buildPlaygroundRequest";
import { initialParamValues } from "@/lib/docs/playground/initialParamValues";
import { summarizeOperation } from "@/lib/docs/playground/summarizeOperation";

const path = "/api/artist/{id}/stories";
const operation = spec.paths[path];
const read = operation.get;
const fields = read.responses["200"].content["application/json"].schema;
const form = summarizeOperation({ method: "get", path, spec });
const base = "https://api.example.test";
const make = (params: Record<string, string>) => buildPlaygroundRequest(form, { params, body: "", apiKey: "" }, base);
const providers = ["appleTrack", "deezerTrack", "spotifyTrack"];

describe("Read stories", () => {
  it("keeps the SleeveNote form, its response and the authenticated Generate action", () => {
    expect(Object.keys(spec.paths)).toEqual([path]);
    expect(read.security).toEqual([]);
    expect(operation.post.security.length).toBeGreaterThan(0);
    expect(fields.required).toEqual(["status", "artistId", "generating", "stories"]);
    expect(spec.components.schemas.Story.properties.kind.enum).toContain("support");
    const prior = make(initialParamValues(form.parameters));
    expect(prior.method).toBe("GET");
    expect(prior.body).toBeUndefined();
    expect([...new URL(prior.url).searchParams.keys()]).toEqual(["track", "album"]);
    expect(read.description).toContain("/api-reference/stories/generate");
    expect(operation.post.description).toContain("/api-reference/stories/read");
  });

  it("documents all optional controls on Read and keeps cache and identity rules visible", () => {
    const options = read.parameters.filter(p => p.in === "query");
    expect(options.every(p => !p.required)).toBe(true);
    expect(options.map(p => p.name)).toEqual(["track", "album", "recordingId", "releaseId", ...providers, "kinds", "discovery", "fallback", "format", "limit", "requireImage", "includeCredit", "seen", "groupBy"]);
    expect(fields.properties).toHaveProperty("coverage");
    expect(fields.properties).toHaveProperty("credit");
    expect(read.responses).toHaveProperty("409");
    expect(read.responses).toHaveProperty("503");
    expect(read.responses["200"]).toHaveProperty("headers.Cache-Control");
    expect(read.description).toContain("starts no research");
  });

  it("uses Music Nerd recording and release IDs without requiring either service again", () => {
    const params = {
      "path:id": "10000000-0000-4000-8000-000000000002",
      "query:recordingId": "20000000-0000-4000-8000-000000000001",
      "query:releaseId": "30000000-0000-4000-8000-000000000001",
    };
    const url = new URL(make(params).url);
    expect([...url.searchParams.keys()]).toEqual(["recordingId", "releaseId"]);
    expect(url.searchParams.get("recordingId")).toEqual(params["query:recordingId"]);
    expect(url.searchParams.get("releaseId")).toEqual(params["query:releaseId"]);
    expect(fields.properties).toHaveProperty("recordingId");
    expect(fields.properties).toHaveProperty("artistIds");
    expect(fields.properties).toHaveProperty("releaseId");
    expect(read.description).toContain("Music Nerd recording ID");
  });

  it.each(providers)("encodes %s with all 50 exclusions in one GET", name => {
    const seen = Array.from({ length: 50 }, (_, i) => "11111111-1111-4111-8111-" + (i + 1).toString().padStart(12, "0"));
    const values = {
      [name]: name === "spotifyTrack" ? "0".repeat(22) : "1".repeat(20),
      seen: seen.join(","), kinds: "track,artist,discovery", discovery: "direct",
      format: "compact", requireImage: "false", includeCredit: "true", limit: "9", fallback: "artist",
    };
    const params = Object.fromEntries(Object.entries(values).map(([k, v]) => ["query:" + k, v]));
    const call = make({ ...params, "path:id": "10000000-0000-4000-8000-000000000001" });
    const url = new URL(call.url);
    expect(call.method).toBe("GET");
    expect(call.body).toBeUndefined();
    expect(Object.fromEntries(url.searchParams)).toEqual(values);
    expect(url.searchParams.getAll("seen")).toHaveLength(1);
    expect(url.searchParams.get("seen")?.split(",")).toEqual(seen);
  });
});

it("describes artist turns only for a recording while preserving billing roles", () => {
  for (const get of [read]) {
    const kinds = get.parameters.find(p => p.name === "kinds");
    expect(kinds?.description).toContain("artist stories rotate in billing order");
    expect(kinds?.description).toContain("newest first for each artist");
    expect(kinds?.description).toContain("does not change anyone’s role");
  }
});
