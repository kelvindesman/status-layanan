# Status Layanan Yuki Tera Solution

Public status page for services run by Yuki Tera Solution: https://status-layanan.yukiterasolution.com

Built on [Upptime](https://upptime.js.org). GitHub Actions checks each service every 5 minutes, commits
response times to this repo, opens an issue (assigned to the owner) when a check fails, and closes it on
recovery. The status page is built to the `gh-pages` branch.

## Monitored

| Service | Check |
| --- | --- |
| BosQ (Aplikasi Kasir) | `https://bosq.yukiterasolution.com` returns 2xx within 10 s |
| Sinar Suar Baru (Aplikasi Kasir) | `https://sinarsuarbaru.com` returns 2xx within 10 s |

Phase 2 (not active): Supabase Auth `/auth/v1/health` checks per project. Secrets already set:
`BOSQ_AUTH_HEALTH_URL`, `BOSQ_SUPABASE_KEY`, `SSB_AUTH_HEALTH_URL`, `SSB_SUPABASE_KEY`.

## Operating notes

- Change monitors, branding (`status-website.css`) and Bahasa copy (`i18n`) in `.upptimerc.yml` only.
- No `GH_PAT` is set: workflows run on the built-in `GITHUB_TOKEN` (repo default workflow permission = write).
  Upptime's generated workflows carry a secret allowlist (`SECRETS_CONTEXT`). When adding a new `$SECRET`
  to the config, add it to that allowlist in `uptime.yml`, `response-time.yml` and `setup.yml` in the same
  commit (sorted), because `GITHUB_TOKEN` cannot push workflow changes and Update Template CI will fail.
- Incidents and scheduled maintenance: open an issue with label `status` (and the service slug label).
  Write the update in Bahasa Indonesia; it appears on the page.
- Limits: checks run from GitHub-hosted runners (US), minimum interval 5 minutes, and cron runs can be delayed
  under GitHub load. A green check means the public homepage responds, not that a sale can be saved.

<!--start: status pages-->
<!--end: status pages-->
