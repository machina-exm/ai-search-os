#!/usr/bin/env bash
# Launches the DataForSEO MCP server with credentials from .env.
# Uses the locally installed binary so startup stays well under the MCP connect timeout.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [[ -f "$ROOT_DIR/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env"
  set +a
fi

export DATAFORSEO_USERNAME="${DATAFORSEO_LOGIN:-${DATAFORSEO_USERNAME:-}}"
export DATAFORSEO_PASSWORD="${DATAFORSEO_PASSWORD:-}"
export ENABLED_MODULES="${ENABLED_MODULES:-SERP,KEYWORDS_DATA,DATAFORSEO_LABS,ONPAGE,AI_OPTIMIZATION}"

if [[ -z "$DATAFORSEO_USERNAME" || -z "$DATAFORSEO_PASSWORD" ]]; then
  echo "dataforseo: DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD are empty in $ROOT_DIR/.env (API calls will fail)" >&2
fi

BIN="$ROOT_DIR/node_modules/.bin/dataforseo-mcp-server"
if [[ -x "$BIN" ]]; then
  exec "$BIN"
fi
echo "dataforseo: local install missing, falling back to npx (slow; run 'npm install' in $ROOT_DIR)" >&2
exec npx -y dataforseo-mcp-server
