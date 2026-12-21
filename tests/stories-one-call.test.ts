import { expect, it } from "vitest";
import spec from "../content/source/api-reference/openapi/artist-stories.json";

const post = spec.paths["/api/artist/{id}/stories"].post;
const stories = "#/components/schemas/Stories";

it("returns exactly what Read stories returns, on 200 and 202", () => {
  expect(Object.keys(post.responses)).toEqual(["200", "202", "400", "401", "404", "500"]);
  for (const status of ["200", "202"] as const)
    expect(post.responses[status].content["application/json"].schema.$ref).toBe(stories);
  expect(JSON.stringify(post.responses)).not.toMatch(/jobId|alreadyRunning/);
  expect(post.responses["200"].content["application/json"].example.generating).toBe(false);
  expect(post.responses["202"].content["application/json"].example.generating).toBe(true);
});

it("keeps the description to one sentence that says to poll the same POST", () => {
  expect(post.description.split(". ")).toHaveLength(1);
  expect(post.description).toMatch(/again until `generating` is false/);
  expect(post.responses["200"].description).toMatch(/10 minutes.*limit/);
});
