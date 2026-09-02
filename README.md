# Brad

## Connectors

- [`connectors/ponytail`](connectors/ponytail) — the full [Ponytail](https://github.com/DietrichGebert/ponytail) plugin: "lazy senior dev" mode for AI coding agents (YAGNI, stdlib-first, no unrequested abstractions), with its Claude Code/Codex/Copilot plugin manifests, skills, slash commands, hooks, and the `ponytail-mcp` MCP server. Vendored from [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) (commit `2ed6c52`), MIT licensed.
- [`connectors/omniroute`](connectors/omniroute) — the full [OmniRoute](https://github.com/diegosouzapw/OmniRoute) AI gateway monorepo: routes AI coding tools through 355+ providers (150+ free tiers) behind one endpoint. Includes the `@omniroute/opencode-plugin` OpenCode editor plugin and the built-in MCP server (`open-sse/mcp-server`, 110 tools) — the MCP server is not standalone; it requires running the full gateway (`omniroute --mcp`, via npm/Docker/source — see `connectors/omniroute/README.md`). Vendored from [diegosouzapw/OmniRoute](https://github.com/diegosouzapw/OmniRoute) (commit `2c6e6cd`), MIT licensed.
