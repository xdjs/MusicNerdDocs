import {expect,it} from "vitest";
import spec from "../content/source/api-reference/openapi/story-reviews.json";
import stories from "../content/source/api-reference/openapi/artist-stories.json";
const route="/api/artist/{id}/stories/reviews";
const review=spec.paths[route];
it("keeps both review actions under one artist with a personal session",()=>{
 expect(Object.keys(spec.paths)).toEqual([route]);
 for(const op of [review.get,review.post]) {
  expect(op.security).toEqual([{privyBearer:[]}]);
  expect(op.parameters.filter(p=>p.in==="path").map(p=>p.name)).toEqual(["id"]);
  expect(op.responses).toHaveProperty("401");
  expect(op.responses).toHaveProperty("403");
 }
 expect(review.get.parameters.map(p=>p.name)).toEqual(["id","view","limit","before"]);
 expect(review.post.responses).toHaveProperty("409");
 expect(Object.keys(spec.components.schemas.Event.properties)).toEqual(["versionId","eventCount","action","note"]);
 expect(stories.paths["/api/artist/{id}/stories"].get.parameters.map(p=>p.name)).not.toContain("jobId");
 expect(review.get.description).not.toMatch(/admin\/review-queue|origin/);
});
