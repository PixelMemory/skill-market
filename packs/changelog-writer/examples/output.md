# Example output

This is the **actual output** produced by running the agent against a small Node CLI repo (`todols`) with 11 commits since its last `v1.0.0` tag — including realistic noise (Dependabot bumps, merge commits, a WIP commit, a refactor).

The agent wrote this to `CHANGELOG.md` and reported back inline:

```markdown
# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-05-27

### Added
- Added a `--csv` output flag to export results in a spreadsheet-friendly format.

### Changed
- Improved `--help` output with examples and clearer flag descriptions.

### Fixed
- Fixed a crash when formatting a null date; the formatter now returns an empty string instead.
- Fixed a crash when running with `--json` and no file path provided.
- Fixed a startup crash that occurred when the database file was empty.

### Security
- Updated `typescript-eslint` to address CVE-2024-12345 in a transitive dependency.
```

The agent then reported:

> Wrote new entry to `/tmp/dogfood-cw/CHANGELOG.md`.
>
> 11 commits total. **6 classified**, **5 filtered**.
>
> Classified: 1 Added · 1 Changed · 3 Fixed · 1 Security
> Filtered: 2 merge commits with no body, 1 `wip:` commit, 1 pure-internal refactor, 1 Dependabot bump with no security note.
>
> The working tree is now dirty — commit when you're ready:
>
>     git add CHANGELOG.md && git commit -m "docs: changelog for v1.1.0"
