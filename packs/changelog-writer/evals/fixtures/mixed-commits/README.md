# Fixture: mixed-commits

A small git repo with commits spanning Added / Changed / Fixed plus noise that should be filtered (merge commits, WIP, Dependabot without security note).

The runner is expected to set up this fixture as a real git repo with the commits described in `history.json` (eval runner v1.1+). For v1.0 (structure-only validation), this directory simply documents the intent.
