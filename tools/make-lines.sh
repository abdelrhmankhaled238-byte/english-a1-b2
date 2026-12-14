#!/usr/bin/env bash
# Generate a spoken line with the same voice, rate and encoding as the shipped clips.
#
#   tools/make-lines.sh "This is my sister." f      # female voice (Hana)
#   tools/make-lines.sh "My brother is a student." m # male voice (Omar)
#
# Voices: f = en_US-hfc_female-medium, m = en_US-ryan-high (Piper). Both are the voices the
# existing clips were made with; the match is measured in docs/VIDEO_AUDIO_GENERATION.md.
# Encoding matches the shipped clips exactly: mp3, 22050 Hz, mono, 24 kbps.
# The file name is the FNV-1a hash of the normalised text, which is how the app looks a clip up,
# and the hash is added to content/audio-index.json so the player finds it.
#
# Models are downloaded once into ${PIPER_MODELS:-/tmp/piper-voices} (they are 60-120 MB, so they
# are not in the repo). Requires: python3 -m pip install piper-tts, ffmpeg, node.
set -euo pipefail
text="${1:?text}"
voice="${2:-f}"
models="${PIPER_MODELS:-/tmp/piper-voices}"
mkdir -p "$models"
case "$voice" in
  f) name=en_US-hfc_female-medium; dir=hfc_female/medium ;;
  m) name=en_US-ryan-high;          dir=ryan/high ;;
  *) echo "voice must be f or m" >&2; exit 2 ;;
esac
onnx="$models/$name.onnx"
if [ ! -f "$onnx" ]; then
  base=https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US
  curl -sL -o "$onnx" "$base/$dir/$name.onnx"
  curl -sL -o "$onnx.json" "$base/$dir/$name.onnx.json"
fi
hash=$(node -e '
const t=process.argv[1];
const n=String(t||"").toLowerCase().replace(/[\u2018\u2019]/g,"'\''").replace(/[^a-z'\'' ]/g," ").replace(/\s+/g," ").trim();
let h=0x811c9dc5; const b=Buffer.from(n,"utf8");
for (let i=0;i<b.length;i++){h^=b[i];h=Math.imul(h,0x01000193)>>>0;}
process.stdout.write(("0000000"+h.toString(16)).slice(-8));
' "$text")
out="assets/a/$voice/$hash.mp3"
mkdir -p "assets/a/$voice"
tmp=$(mktemp -d)
printf '%s\n' "$text" | piper --model "$onnx" --output_file "$tmp/line.wav" >/dev/null 2>&1
ffmpeg -y -loglevel error -i "$tmp/line.wav" -ar 22050 -ac 1 -b:a 24k "$out"
rm -rf "$tmp"
node -e '
const fs=require("fs");
const [voice,hash]=process.argv.slice(1);
const p="content/audio-index.json";
const idx=JSON.parse(fs.readFileSync(p,"utf8"));
idx.files[voice]=Array.from(new Set([...(idx.files[voice]||[]), hash])).sort();
fs.writeFileSync(p, JSON.stringify(idx));
console.log(`${voice}/${hash}.mp3`);
' "$voice" "$hash"
