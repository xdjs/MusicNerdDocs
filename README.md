# Music Nerd Docs

Public docs: [docs.musicnerd.net](https://docs.musicnerd.net). The existing
`musicnerd-docs.vercel.app` host remains available for bookmarks and deep links.
Production canonical metadata and machine-readable links use the new domain;
local and preview URL selection and API environment routing remain unchanged.

Documentation for the [Music Nerd API](https://github.com/xdjs/MusicNerdAPI): guides, an OpenAPI-driven reference with an in-page **Try it** playground, and AI-readable copies (`/llms.txt`, `/llms-full.txt`, Markdown for every page).

```bash
pnpm install
pnpm dev
```

See [`AGENTS.md`](AGENTS.md) for layout, conventions and how to add an endpoint.

## Artist knowledge contract and design history

The [Research an artist guide](content/source/research-an-artist.mdx) walks through the artist knowledge and interview calls in order; the [OpenAPI reference](content/source/api-reference/openapi/knowledge.json) documents each endpoint. The earlier design records remain available:

- [Shared artist knowledge tools](proposals/artist-knowledge-tools.md) and [draft OpenAPI](proposals/artist-knowledge.openapi.json) — MusicNerdWeb#1424.
- [Agent requirements: implemented, planned and missing](proposals/agent-requirements-assessment.md) — MusicNerdWeb#1424 and #1422.
