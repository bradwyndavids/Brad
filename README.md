# Brad

## Connectors

- [`connectors/ponytail`](connectors/ponytail) — the full [Ponytail](https://github.com/DietrichGebert/ponytail) plugin: "lazy senior dev" mode for AI coding agents (YAGNI, stdlib-first, no unrequested abstractions), with its Claude Code/Codex/Copilot plugin manifests, skills, slash commands, hooks, and the `ponytail-mcp` MCP server. Vendored from [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) (commit `2ed6c52`), MIT licensed.
- [`connectors/omniroute`](connectors/omniroute) — the full [OmniRoute](https://github.com/diegosouzapw/OmniRoute) AI gateway monorepo: routes AI coding tools through 355+ providers (150+ free tiers) behind one endpoint. Includes the `@omniroute/opencode-plugin` OpenCode editor plugin and the built-in MCP server (`open-sse/mcp-server`, 110 tools) — the MCP server is not standalone; it requires running the full gateway (`omniroute --mcp`, via npm/Docker/source — see `connectors/omniroute/README.md`). Vendored from [diegosouzapw/OmniRoute](https://github.com/diegosouzapw/OmniRoute) (commit `2c6e6cd`), MIT licensed.
- [`connectors/graphify`](connectors/graphify) — the full [Graphify](https://github.com/Graphify-Labs/graphify) CLI + assistant skill: maps a codebase (and docs, PDFs, images, video) into a queryable knowledge graph via `/graphify` in your AI coding assistant, parsed locally with tree-sitter. Includes the `graphify` Python CLI and its per-platform skill files (Claude Code, Cursor, Codex, Copilot, and 15+ more). Vendored from [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) (commit `33362d9`), Apache-2.0 licensed.
- [`connectors/agent-skills`](connectors/agent-skills) — the full [Agent Skills](https://github.com/addyosmani/agent-skills) plugin: 25 production-grade engineering skills for AI coding agents (spec, plan, build, test, review, ship) with 9 slash commands mapping to the dev lifecycle. Includes plugin manifests for Claude Code, Codex, and other agents, plus its skills, commands, agents, and hooks. Vendored from [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) (commit `d2c37ef`), MIT licensed.

### Running the ponytail-mcp connector locally

`connectors/ponytail/ponytail-mcp` has no hosted sign-in service — it's a local `stdio` MCP server, so it can't be added as a remote/OAuth connector. This repo's [`.mcp.json`](.mcp.json) wires it up for local use in Claude Code:

```bash
cd connectors/ponytail/ponytail-mcp && npm install   # one-time, installs its deps
```

Then open this repo in Claude Code and approve the `ponytail` server when prompted — it runs as a subprocess, no auth required.
