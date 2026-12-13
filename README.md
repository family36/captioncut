# CaptionCut

[Try the app](https://family36.github.io/captioncut/) · [Watch the 22-second demo](https://family36.github.io/captioncut/captioncut-demo.mp4)

Preflight an English hackathon demo without uploading its video. Run Node 22+ with `node --test audit.test.mjs`. Serve this folder with `python -m http.server 4316 --bind 127.0.0.1` and open http://127.0.0.1:4316. No build, account or network API required.

Try the sample. Fit timing at 17 characters per second and a 90-second cap. Change the target to 6 to see residual warnings. Undo or save a separate SRT. Load plain SRT or simple WebVTT blocks and optionally attach a local video to seek by timestamp. The video itself is never shortened.

The checker counts Unicode code points after removing tags and collapsing whitespace. These thresholds are editorial preferences. Review sync by ear after fitting. Simultaneous cues, out-of-window cues and dense text may require manual editing. Export normalizes ordering, identifiers and timing, and discards VTT metadata. Keep your source file.

Built for Silicon Valley Buildathon with AI coding assistance. Vanilla browser APIs, no third-party runtime assets.

## Before and after

![Three flagged captions in the sample](captioncut-before.png)
![Timing adjustments clear all three warnings at 17 characters per second](captioncut-after.png)
