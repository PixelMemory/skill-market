<!--
Thanks for contributing to Skill Market!
Before opening, please confirm the items below.
For new packs, also read REVIEW_BAR.md.
-->

## What this PR does

<!-- 1–3 sentences. New pack? Bump? Bug fix? -->

## For new or updated packs

- [ ] I ran `./install/validate-pack.sh packs/<pack-id> --strict` and it passed
- [ ] I ran `node cli/bin/skill-market.js install packs/<pack-id> /tmp/test --local --force` and it copied the agent files cleanly
- [ ] I have actually run this pack end-to-end on at least one platform marked `tested: true` (not just authored it)
- [ ] The `examples/` directory contains real outputs from running the pack, not invented ones
- [ ] The README covers: what you give it, what you get back, how to install, the literal first sentence to send the agent, edge cases
- [ ] If a new role or category is needed, I've proposed it in a separate PR amending `spec/roles.md`
- [ ] I license this contribution under Apache-2.0 (inbound = outbound) and signed off my commits with `git commit -s`

## For changes to existing packs

- [ ] Bumped `version` in pack.yaml (patch / minor / major per SemVer)
- [ ] If this is a breaking behavior change, the version bump is **major**

## For spec or installer changes

- [ ] Updated `spec/PACK_FORMAT.md` and/or `spec/manifest.schema.json` together — they have to stay in sync
- [ ] Validated existing packs still pass `validate-pack.sh --strict`
