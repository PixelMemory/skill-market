#!/usr/bin/env bash
# Wrapper that sets PATH to use the nvm-installed Node before running `npm run dev`.
# The system Node (/opt/homebrew/bin/node) is broken on this machine due to an
# icu4c version mismatch; remove this file once that's fixed.
set -euo pipefail
export PATH="/Users/felixhao/.nvm/versions/node/v19.6.0/bin:$PATH"
cd "$(dirname "$0")"
exec npm run dev
