import { expect, it } from "vitest";
import spec from "../content/source/api-reference/openapi/artist-stories.json";

const story = spec.components.schemas.Story.properties;
const get = spec.paths["/api/artist/{id}/stories"].get;

it.each(["headline", "text"] as const)("accepts saved %s beyond current writing targets", key => {
  expect(story[key].type).toBe("string");
  expect(story[key]).not.toHaveProperty("maxLength");
  expect(story[key]).toHaveProperty("description", expect.stringMatching(/longer|wrap/i));
});

it("distinguishes artist activity from an empty result and explains the fallback", () => {
  expect(get.description).toMatch(/artist-wide/);
  expect(get.description).toMatch(/empty.{0,90}generation/i);
  expect(get.description).toMatch(/stories\.track.*stories\.album.*stories\.artist/);
});
