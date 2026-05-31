# Example input

The user opens their project (a small Node CLI called `todols`) in Claude Code and says:

> Use the changelog-writer subagent to write the entry for version 1.1.0.

The agent runs `git describe --tags --abbrev=0` and discovers the last tag is `v1.0.0`. The range is `v1.0.0..HEAD`.

It pulls 11 commits since the tag:

```
fix: handle empty database file on startup without crashing
chore: bump axios from 1.6.0 to 1.6.5
Merge pull request #42 from user/feature/x
wip: trying to fix the auth bug
fix: prevent crash when --json is passed without a file path
chore(deps): bump typescript-eslint from 6.0 to 7.0 [security: CVE-2024-12345 in transitive dep]
refactor: extract list-renderer into its own module
docs: improve --help output with examples and flag descriptions
fix: format-date returns empty string for null instead of crashing
feat: --csv output flag for spreadsheet-friendly export
Merge branch 'main' into feature/x
```

After classification:

- **Added**: 1 (the `--csv` flag)
- **Changed**: 1 (`--help` output improvements — kept because it's user-visible)
- **Fixed**: 3 (the bug fixes)
- **Security**: 1 (the typescript-eslint CVE bump, escalated from chore because of the security note)

Filtered (5): 2 merge commits with no body, 1 `wip:` commit, 1 pure-internal refactor, 1 Dependabot bump without a security note.

No existing `CHANGELOG.md`, so the agent creates one with the Keep-a-Changelog preamble.
