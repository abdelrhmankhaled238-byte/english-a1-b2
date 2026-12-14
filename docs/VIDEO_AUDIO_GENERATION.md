# Generating a missing spoken line

The lessons only speak clips that ship with the app. When a unit never recorded a line a lesson
needs, the line is generated with the same engine and the same voice the existing clips came from,
so it sits beside them without a seam. This file records exactly how, so any line can be rebuilt
later without guesswork.

## Engine and voices

- Engine: Piper (rhasspy/piper), MIT licence, runs offline on CPU. No account, no quota, no per-line cost.
- `f` (Hana): `en_US-hfc_female-medium`
- `m` (Omar): `en_US-ryan-high`

Both are the voices the shipped clips were made with. Measured against shipped clips by
re-synthesising a line that is already in the app and comparing it to the shipped file:

| voice | shipped line | duration (generated / shipped) | RMS (generated / shipped) | mean-spectrum cosine |
| --- | --- | --- | --- | --- |
| f | "I have one brother." | 1.60 s / 1.59 s | 6544 / 6508 | 0.978 |
| m | "Hello, my name is Omar." | 1.44 s / 1.40 s | 6991 / 6615 | 0.992 |

## Encoding

The shipped clips are mp3, 22050 Hz, mono, 24 kbps. Generated lines use the same, because that
encoding is what makes them indistinguishable next to a recorded line (24 kbps cuts the top end, so
a full-band file would sound different even with the same voice).

## Reproducing a line

```bash
tools/make-lines.sh "This is my sister." f     # female
tools/make-lines.sh "My brother is a student." m
```

The script downloads the voice model once into `${PIPER_MODELS:-/tmp/piper-voices}`, synthesises at
the voice's default rate, encodes at 22050 Hz mono 24 kbps, writes `assets/a/<voice>/<hash>.mp3`
where `<hash>` is the FNV-1a hash of the normalised text (the same key the player uses), and adds
the hash to `content/audio-index.json`.

After adding lines, run `node tools/make-envelopes.mjs` so the lesson's mouth envelopes match the
new audio, then `node tools/check-videos.mjs`.
