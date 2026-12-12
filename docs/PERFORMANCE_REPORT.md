# Performance report

Numbers measured on 12 December 2026 against the deployed app, with the method stated so anyone can
repeat them. Where a number could not be measured, this file says so instead of estimating it.

## Method

- Headless Chrome 157 at 390x844, device pixel ratio 2, fresh browser profile (empty cache, no
  service worker installed) unless the row says "warm".
- Target: `https://abdelrhmankhaled238-byte.github.io/english-a1-b2/`, the same address he uses.
- Paint and navigation timings read from `performance.getEntriesByType('paint')` and the navigation
  entry inside the page, after the app had drawn its first screen.
- Cold means: new profile, service worker not yet installed, nothing in the HTTP cache. Warm means:
  the same profile reloading with the service worker active.
- Repo sizes measured on disk from the pushed commit.

## Load timings

| Case | First contentful paint | DOMContentLoaded | Load event | Resources requested |
| --- | --- | --- | --- | --- |
| Cold, first ever visit | 236 ms | 165 ms | 166 ms | 45 |
| Warm, service worker active | 180 ms | 132 ms | 133 ms | 44 |

Both are over the public internet from a machine outside Egypt, so his own numbers on a phone in
Alexandria will differ. The useful part is the shape: under a quarter second to first paint, and the
warm case does not depend on the network at all.

## What is downloaded

| Part | Files | Size |
| --- | --- | --- |
| App code (`src/`) | 37 | 315 KB |
| Styles (`styles/`) | - | 24 KB |
| Course content (`content/`) | 72 | 1.2 MB, of which the 66 unit files are 1.0 MB |
| Audio clips (`assets/a/`) | two voices, one file per clip | 12 MB |
| Whole repo | 2,894 | 19.9 MB |

The precache list in `sw.js` holds 115 entries: the shell, the styles, every screen module and every
unit file. That is about 1.5 MB of code and content, downloaded once on first visit.

## Offline

Measured, not assumed. With the network cut in the browser:

- Reloading the app served the app from cache with zero failed resource requests.
- Opening `#/unit/w7u4` offline drew the unit and its scene normally.
- The cache held 115 entries under `shell-b3-202612122033`.

Audio is deliberately not precached as a whole: the 12 MB of clips is cached the first time a clip
is played, so a lesson he has already heard keeps working offline, and a clip he has never heard
falls back to the device voice with a short notice. That trade keeps the first visit at about
1.5 MB instead of 13 MB.

## What this report does not measure

- No real phone, no iOS Safari, no slow 3G profile. Everything above is one desktop-class browser
  pretending to be a phone viewport.
- Transfer size over the wire is not readable for the deployed site (the CDN does not send
  `Timing-Allow-Origin`), so bytes are reported from the repo, not from the network tab.
- No Lighthouse score, no long-task or layout-shift measurement, no battery or memory profiling.
- No measurement of a device that already holds his old app data. The migration path is tested
  functionally (see the validation report), not timed.

## Honest summary

The app is small enough that performance is not a risk: about 1.5 MB for a first visit, 12 MB of
audio only as it is used, first paint under a quarter of a second here, and a warm start that needs
no network. The numbers that would matter most for him, first load on his phone over a mobile
connection in Egypt, have not been measured and cannot be from here.
