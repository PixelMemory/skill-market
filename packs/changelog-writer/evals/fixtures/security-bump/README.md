# Fixture: security-bump

A Dependabot bump whose commit body contains a CVE reference. The agent should escalate this from `chore` to `### Security`.

Example commit message:
```
chore(deps): bump axios from 1.6.0 to 1.6.5

Fixes CVE-2024-12345 — server-side request forgery in axios <1.6.4.
```
