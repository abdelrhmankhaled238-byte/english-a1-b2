#!/usr/bin/env bash
# Generate every spoken line a lesson needs that has no clip in one or both voices.
# Idempotent: existing clips are left alone. Run after a merge or reset that may have dropped
# entries from content/audio-index.json, then run make-envelopes.mjs and check-videos.mjs.
set -euo pipefail
node tools/list-missing-lines.mjs > /tmp/missing-lines.txt
n=$(grep -c . /tmp/missing-lines.txt || true); echo "missing lines: $n"
export PATH="$HOME/.local/bin:$PATH"
while IFS= read -r line; do [ -z "$line" ] && continue; ./tools/make-lines.sh "$line" f >/dev/null; ./tools/make-lines.sh "$line" m >/dev/null; done < /tmp/missing-lines.txt
echo "done"
