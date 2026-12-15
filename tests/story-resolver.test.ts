import { initialParamValues } from "@/lib/docs/playground/initialParamValues";
import { expect, it } from "vitest";
import lookup from "../content/source/api-reference/openapi/artist-lookups.json";
import { buildPlaygroundRequest } from "@/lib/docs/playground/buildPlaygroundRequest";
import { summarizeOperation } from "@/lib/docs/playground/summarizeOperation";

const path = "/api/artists";
const read = lookup.paths[path].get;
it.each(["apple", "deezer", "spotify"])("resolves a %s identity without a second Stories URL", provider => {
  const form = summarizeOperation({method: "get", path, spec: lookup});
  const track = provider + "Track";
  const artist = provider + "Artist";
  const value = provider === "spotify" ? "ab".repeat(11) : "123";
  const params = {["query:"+track]:value, ["query:"+artist]:value};
  const call = buildPlaygroundRequest(form,{params, body:"",apiKey:""},"https://example.test");
  expect(Object.fromEntries(new URL(call.url).searchParams)).toEqual({[track]:value, [artist]:value});
  expect(read.parameters.map(p => p.name)).toEqual(expect.arrayContaining([track,artist]));
  expect(read.responses).toHaveProperty("404");
  expect(read.summary).toContain("track");
  expect(read.description).toContain("billing order");
  expect(read.description).toContain("/api-reference/stories/read");
});

it("lets a player replace the example name with a track without a write-enabled search flag", () => {
  const form = summarizeOperation({method:"get", path, spec:lookup});
  const params = {...initialParamValues(form.parameters), "query:name":"", "query:appleTrack":"123"};
  const call=buildPlaygroundRequest(form,{params, body:"",apiKey:""},"https://example.test");
  expect(Object.fromEntries(new URL(call.url).searchParams)).toEqual({readOnly:"true",appleTrack:"123"});
});
