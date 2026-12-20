import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

const DIR = "content/source/api-reference/openapi/";
const SCHEMES: Record<string, string> = {
  privyBearer: "The signed-in user's access token; see [Authentication](/authentication#access-token).",
  adminBearer: "A Music Nerd admin's access token; see [Authentication](/authentication#access-token).",
  apiKey: "A long-lived API key for servers; see [Authentication](/authentication#api-key).",
};
const NOT_SIGNED_IN = "No token, an invalid or expired token, or no Music Nerd user for it.";
/** Routes that make the user on a first call, or need none, and the shared OAuth response. */
const INVALID_TOKEN = "No token, or an invalid or expired one.";
const TOKEN_OR_KEY = "No valid access token or API key.";
const TOKEN_OR_SERVER = "No credential, or an invalid token or research key.";

type Json = any;

const specs = readdirSync(DIR).map(file => ({
  file,
  spec: JSON.parse(readFileSync(DIR + file, "utf8")) as Json,
}));

const operations = specs.flatMap(({ file, spec }) =>
  Object.entries<Json>(spec.paths ?? {}).flatMap(([path, methods]) =>
    Object.entries<Json>(methods)
      .filter(([, operation]) => operation?.responses)
      .map(([method, operation]) => {
        const response = (status: string) => {
          const value = operation.responses[status];
          const name = value?.$ref?.split("/").pop();
          return name ? spec.components.responses[name] : value;
        };
        const schemes = (operation.security ?? []).flatMap(Object.keys) as string[];
        return { name: `${file} ${method} ${path}`, operation, response, schemes };
      }),
  ),
);
const signedIn = operations.filter(({ schemes }) => schemes.includes("privyBearer"));

describe("authorization text", () => {
  it("describes each credential the same way in every file, linking to Authentication", () => {
    const wrong = specs.filter(({ spec }) => {
      const schemes = spec.components?.securitySchemes ?? {};
      return (
        schemes.PrivyAuth ||
        Object.entries(SCHEMES).some(([name, text]) => schemes[name] && schemes[name].description !== text)
      );
    });
    expect(wrong.map(({ file }) => file)).toEqual([]);
  });

  it("describes a 401 with the standard text for what the endpoint accepts", () => {
    const wrong = signedIn.filter(({ response, schemes }) => {
      const text: string | undefined = response("401")?.description;
      if (!text) return false;
      if (schemes.includes("apiKey")) return text !== TOKEN_OR_KEY;
      if (schemes.some(name => /^researchService$/i.test(name))) return text !== TOKEN_OR_SERVER;
      return text !== INVALID_TOKEN && !text.startsWith(NOT_SIGNED_IN);
    });
    expect(wrong.map(({ name }) => name)).toEqual([]);
  });

  it("says who may call an endpoint that only the claimant or an admin can use", () => {
    const wrong = signedIn.filter(
      ({ operation, response }) =>
        /claimant/i.test(response("403")?.description ?? "") &&
        !/claimant|admin|owner/i.test(operation.description ?? ""),
    );
    expect(wrong.map(({ name }) => name)).toEqual([]);
  });
});
