#!/usr/bin/env bash
# Run with Bash (Git Bash on Windows) from any directory.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
client=$(mktemp -d)
trap 'rm -rf "$client"' EXIT
export DISABLE_TELEMETRY=1 DO_NOT_TRACK=1
cd "$client"
skill=.agents/skills/svg2video/SKILL.md
skills=(npx --yes skills@1.11.0)
"${skills[@]}" add "$root" --list
"${skills[@]}" add "$root" --project --skill svg2video --copy --yes \
  --agent codex claude-code gemini-cli cursor github-copilot
cmp "$root/$skill" "$skill"
cmp "$skill" .claude/skills/svg2video/SKILL.md
"${skills[@]}" list --project --json > installed.json
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const installed = JSON.parse(readFileSync('installed.json', 'utf8'));
assert.equal(installed.length, 1);
const [skill] = installed;
assert.equal(skill.name, 'svg2video');
assert.equal(skill.scope, 'project');
for (const client of ['Codex', 'Claude Code', 'Gemini CLI', 'Cursor', 'GitHub Copilot']) {
  assert.ok(skill.agents.includes(client), client);
}
JS
echo "Verified svg2video in a clean project."
