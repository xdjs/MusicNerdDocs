import { expect, it } from "vitest";
import spec from "../content/source/api-reference/openapi/artist-stories.json";

const post = spec.paths["/api/artist/{id}/stories"].post;
const stories = "#/components/schemas/Stories";

it("returns the saved stories on every POST, with the job when one runs", () => {
  expect(Object.keys(post.responses)).toEqual(["200", "202", "400", "401", "404", "500"]);
  expect(post.responses["200"].content["application/json"].schema.$ref).toBe(stories);
  const [view, job] = post.responses["202"].content["application/json"].schema.allOf;
  expect(view.$ref).toBe(stories);
  expect(job.required).toEqual(["jobId", "alreadyRunning"]);
  expect(post.responses["200"].content["application/json"].example.generating).toBe(false);
  expect(post.responses["202"].content["application/json"].example.generating).toBe(true);
});

it("tells a client to poll the same POST until generating is false", () => {
  expect(post.description).toMatch(/again while `generating` is true/);
  expect(post.description).toMatch(/10 minutes/);
  expect(post.description).toMatch(/nothing reliable/);
  expect(post.responses["200"].description).toMatch(/limit/);
});
