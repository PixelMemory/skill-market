# Fixture: no-tags

A git repo with ~15 commits and no tags at all. The agent should fall back to "last 30 commits" (or full history when fewer than 30) and explicitly note the missing tag in its report.
