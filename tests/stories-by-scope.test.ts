import { expect, it } from "vitest";
import spec from "../content/source/api-reference/openapi/artist-stories.json";
import { buildPlaygroundRequest } from "@/lib/docs/playground/buildPlaygroundRequest";
import { initialParamValues } from "@/lib/docs/playground/initialParamValues";
import { summarizeOperation } from "@/lib/docs/playground/summarizeOperation";

const path = "/api/artist/{id}/stories";
const read = spec.paths[path].get;
const form = summarizeOperation({ method: "get", path, spec });
const original = initialParamValues(form.parameters);
const send = (params: Record<string, string>) =>
  buildPlaygroundRequest(
    form,
    { params, body: "", apiKey: "" },
    "https://api.example.test",
  );
it("keeps title callers on one public read with two optional titles", () => {
  expect(Object.keys(spec.paths)).toEqual([path]);
  expect(read.security).toEqual([]);
  expect([...new URL(send(original).url).searchParams.keys()]).toEqual([
    "track",
    "album",
  ]);
  const { example } = read.responses["200"].content["application/json"];
  const schema = spec.components.schemas.Stories;
  expect(read.responses["200"].content["application/json"].schema.$ref).toBe(
    "#/components/schemas/Stories",
  );
  expect(schema.required).toContain("generating");
  expect(schema.properties.stories.required).toEqual([
    "track",
    "album",
    "artist",
  ]);
  expect(example.stories).toMatchObject({
    track: [],
    album: [],
    artist: [{ kind: "artist" }, { kind: "discovery" }],
  });
  expect(example.support.kind).toBe("support");
  expect(read.parameters.map((p) => p.name)).toEqual(["id", "track", "album"]);
  expect(JSON.stringify(read)).not.toContain("groupBy");
  expect(read.description).toMatch(/discovery/);
  expect(read.description).toMatch(/no research/);
});
it("explains subject order and visibility without changing generation", () => {
  expect(read.description).toMatch(
    /stories\.track.*stories\.album.*stories\.artist/,
  );
  expect(read.description).toMatch(/private/i);
  expect(read.description).toMatch(/generating/);
  expect(
    read.parameters.find((param) => param.name === "album")?.description,
  ).toMatch(/album stories/);
  expect(JSON.stringify(spec.paths[path].post)).not.toContain("groupBy");
});
