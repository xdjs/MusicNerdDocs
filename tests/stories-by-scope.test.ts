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
  buildPlaygroundRequest(form, { params, body: "", apiKey: "" }, "https://api.example.test");
it("keeps title callers on one public read with the original flat default", () => {
  expect(Object.keys(spec.paths)).toEqual([path]);
  expect(read.security).toEqual([]);
  expect([...new URL(send(original).url).searchParams.keys()]).toEqual(["track", "album"]);
  const { schema, example } = read.responses["200"].content["application/json"];
  expect(schema.required).toContain("generating");
  expect(schema.properties.stories).toHaveProperty("oneOf.0.type", "array");
  expect(Array.isArray(example.stories)).toBe(true);
});
it("offers three named lists through the same read, including empty lists", () => {
  const request = send({ ...original, "query:groupBy": "scope" });
  expect(request.method).toBe("GET");
  expect(new URL(request.url).searchParams.get("groupBy")).toBe("scope");
  const { stories } = read.responses["200"].content["application/json"].schema.properties;
  expect(stories).toHaveProperty("oneOf.1.required", ["track", "album", "artist"]);
  expect(read.description).toMatch(/discovery/);
  expect(read.description).toMatch(/no research/);
});
it("explains subject order and visibility without changing generation", () => {
  expect(read.description).toMatch(/stories\.track.*stories\.album.*stories\.artist/);
  expect(read.description).toMatch(/private/i);
  expect(read.description).toMatch(/generating/);
  expect(read.parameters.find(param => param.name === "album")?.description).toMatch(/groupBy/);
  expect(JSON.stringify(spec.paths[path].post)).not.toContain("groupBy");
});
