# #132 Video Player (Intermediate)

Play video files from your own device with custom controls and a playlist.
Files are played via temporary object URLs and never uploaded.

## Features
- Multi-file picker (video types validated, others rejected with a message)
- Custom controls: play/pause, seek bar with times, volume, mute,
  playback speed (0.5×–2×), loop, prev/next, fullscreen
- Playlist with play/remove; auto-advance on end
- Canvas-generated 4-second demo clip (recorded in-browser via
  MediaRecorder where supported, live canvas animation otherwise)
- Volume/speed preferences persist in localStorage

## Run
Open `index.html` in any browser (works from `file://`, fully offline).

## Tech
Vanilla HTML/CSS/JS in one file, inline SVG logo, object URLs,
Canvas + MediaRecorder for the demo clip, `localStorage` for prefs only.

## Honest limits
- **No external video** and no streaming; only local files you choose.
- Playable formats depend on the browser's codecs (MP4/WebM safest).
- Playlist files cannot persist across reloads (browsers do not allow
  storing local file handles this way) — re-add files each session.
- Demo-clip recording needs MediaRecorder + canvas.captureStream; without
  them the demo plays as a live canvas animation instead.

Built by MITHAIGHAR TOUFIQ
