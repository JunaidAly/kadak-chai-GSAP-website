<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## HARD RULE: malware scan before every push

Before any `git push` from this repo (by an agent or a person), scan the exact commit
being pushed. Do not push if any check fails or flags something you can't explain; fix it
or ask the owner first. No exceptions, including "small" or "docs only" commits.

1. **Staged code**: search every file in the commit (`git ls-files` / `git diff --cached --name-only`)
   for dangerous or obfuscated code: `eval(`, `new Function(`, `child_process`, `exec(`/`spawn(`,
   `atob(`/`Buffer.from(..., "base64")` on long strings, long hex/base64 blobs, hidden
   `<script>`/`<iframe>` injections, `curl|sh` / `iwr|iex` / `powershell -enc`, crypto-miner or
   wallet strings, and requests to unknown domains. Every hit must be understood and justified.
2. **Install hooks**: `package.json` must have no `preinstall` / `install` / `postinstall` /
   `prepare` scripts unless the owner added them on purpose.
3. **Dependencies**: every `resolved` URL in `package-lock.json` points at
   `https://registry.npmjs.org/`; `npm audit --omit=dev` has no high/critical issues.
4. **Secrets**: no `.env*`, keys, tokens or passwords in the commit (`.gitignore` covers `.env*`).
5. **Binaries**: run Windows Defender on the files being committed
   (`MpCmdRun.exe -Scan -ScanType 3 -File <path>`); it must report no threats.

Report the scan result (pass, or what was found) in the message that accompanies the push.
