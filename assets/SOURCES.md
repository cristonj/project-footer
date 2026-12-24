# SVG provenance

These are the projects' own SVGs, copied byte for byte apart from line endings:

| Asset | Source | Source commit | Git blob |
| --- | --- | --- | --- |
| Vibe | `cristonj/Vibe-DAW/site/wordmark.svg` | `87c5511aa2ffcdd14ffa18a95bad1ddfd1d896c9` | `05447456543e91014b86c1cb9b4810b6c9d0fafb` |
| MusicTheory.Work | `cristonj/MusicTheory/public/brand/wordmark.svg` | `19ce29900385e70ee27075d20e407cf409a166e6` | `69089896a0634958a8c89dd59599f3e56fa29397` |
| ChatRPE | `cristonj/ChatRPE/logo.svg` | `f05fd2e2681cf5b65121d8d994ad41ed82e67d78` | `fc62e0542077faac598bbe08870ae2bab0cccff6` |
| Lacuna | `cristonj/Lacuna/public/brand/wordmark/relief.svg` | `5585ff563f33ab53f1b44765fc627a70edb0257b` | `e35d0306ca69555d065ed24cf775dc62ed8db3a6` |

Verify a copy with `git hash-object assets/NAME.svg`. The blob is the hash after Git normalizes line endings to LF.

The asset build keeps all path coordinates and changes these colors only:

- MusicTheory.Work's pale `#f4f6ff` lettering becomes `currentColor`. Its `#9765fa` violet stays.
- Vibe's white dot becomes `currentColor`. Its saturated gradient and sheen stay.
- Lacuna's charcoal, silver and black relief is untouched. `styles.css` puts it on a pale `#f4f2ed` plate so it stays visible on dark hosts.
- ChatRPE's existing outlined Chat and RPE groups are arranged on one baseline, without the square app icon's background.

All four render as inline vector geometry, without font downloads or raster fallbacks.
