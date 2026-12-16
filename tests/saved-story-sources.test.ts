import { expect, it } from "vitest";
import spec from "../content/source/api-reference/openapi/artist-stories.json";

it("documents the same citation policy for saved stories in both response formats", () => {
  const read = spec.paths["/api/artist/{id}/stories"].get;
  expect(read.description).toContain("approved public upload");
  expect(read.description).toContain("both formats");
  expect(read.description).toContain("private");
  expect(read.description).toContain("source text");
});
