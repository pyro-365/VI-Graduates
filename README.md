# VI Graduates

A browser-based 3D college adventure game built with **Three.js**, telling a four-year engineering college story by **Pegan Kanish P** and **Krishnan S**.

**Play link:** `[Add your GitHub Pages URL here, e.g. https://<username>.github.io/<repo>/]`

---

## Story Summary

*VI Graduates* follows six adult college friends across four years of campus life and highlights a real everyday problem: **delay then rush, phone distraction, and everything landing together**.

- **Year 1 (Playable: Mathi):** Day scholar in Science & Humanities under strict professors and rules (no late coming, no discipline cases). Meets Keerthi and Ajitha, handles ragging safely (clearly shown as wrong and reportable), and makes her first *"work now or scroll"* choice.
- **Year 2 (Switch to Prink):** Lateral-entry hosteller in the core department with friendly staff. Bonds with Gopal and Santa, meets Mathi, navigates fest chaos and reviews, faces a choice on ragging juniors, and continues choosing between working now or delaying work.
- **Year 3 (Prink):** Hackathons, internship, leading an event, soft skills, secret library moments, a misunderstanding leading to a 6-month breakup, and a *"storm"* (a figure of speech for an academic crisis, not weather) where Mathi is falsely accused of copying her project — Prink gathers proof to clear her and love restarts.
- **Year 4 & Ending (Prink):** Clearing arrears, pool drives, rejections and a low phase, recovery with friends and Mathi, a 5-round placement Final Boss (Aptitude, Coding, Group Discussion, Technical, HR), the job offer, and Graduation Day where all six reunite and introduce each other to their parents.

Every year includes a **"work now or scroll"** choice — delayed work piles into that year's Final mission backlog.

---

## Features That Work Now

- **No-build static Three.js app** (relative `./` paths, ready for GitHub Pages)
- **Full 17-location 3D campus** placed from the coordinate CSV/JSON:
  - Detailed exteriors: Main Gate (ID 1), Administration & animated Clock Tower + Fountain (ID 2), Library (ID 4), AI & DS (ID 7), Canteen (ID 14)
  - Labelled low-poly boxes for remaining blocks, plus Playground field (ID 16) and Bus Parking with 5 buses (ID 17)
  - Exterior door triggers on all 17 locations
- **Rigged CC0 3D characters** (Mathi, Prink, Keerthi, Ajitha, Gopal, Santa) with distinct hair/clothing palettes and Three.js `AnimationMixer` crossfades (`idle`, `walk`, `run`, `talk`, `sit`, `0.2s` crossfades)
- **Playable character switch:** Mathi in Year 1, Prink in Years 2–4
- **Third-person movement & camera:** smooth acceleration/turning, `Shift + W` sprinting, stride-matched animation speed, collision sliding, mouse/touch drag orbit, pinch/wheel zoom, building-collision avoidance, and gentle zoom-in during conversations
- **Complete 4-year story flow** (29 Easy / Medium / Final story nodes, backlog tracking, and Year-jump buttons Y1–Y4 in Pause)
- **Startup flow:** Tap to Start screen → both intro videos (`GamingFirst_Page.mp4`, `Characters_Reveal.mp4`) with Mute & Skip → Title Menu (**Continue** / **New Game** / **Replay Intro**)
- **All 11 scene videos** (`./Scenes/Scene1.mp4`–`Scene11.mp4`) wired to story moments with Skip Scene & Mute
- **Google Maps-style 2D minimap & full map modal:** cached base layer, road-snapped blue directions route, red destination pin, blue player puck with heading cone, compass badge, street labels, and 17-building legend
- **5 live student meters:** CGPA, Friendship, Love, Energy, and Attendance
- **Campus Phone drawer** (`M` / `Tab`) with Messages, Tasks (active mission + delayed backlog), and Status tabs
- **In-game clock** (synced to the 3D Admin Clock Tower hands) and **non-blocking mission timers** with Retry / Dismiss on timeout
- **Save / Load** with `localStorage` across 5 campus save checkpoints (`CP01`–`CP05`)
- **Atmosphere & performance:** gradient sky dome, drifting clouds (High mode), warm daylight lighting, soft local shadows, shared-geometry trees & benches, strolling/chatting ambient students, live **FPS counter**, and **Graphics: AUTO / LOW / HIGH** toggle in Pause menu

---

## Planned Features (Not Built Yet)

- Walkable building interiors
- Audio effects, footsteps, and ambient campus soundtrack
- Full mini-games inside academic blocks (coding, circuit, signal, and survey puzzles)
- Website favicon (`favicon.ico`)
- Further optimization/trimming of `AnimationLibrary.glb` (currently 6.36 MB with unused clips)

---

## Controls

| Action | Keyboard / Mouse | Touch |
|---|---|---|
| Move | `W` `A` `S` `D` or Arrow keys | On-screen joystick |
| Run / Sprint | Hold `Shift + W` (or `Shift` + move) | Hold `RUN` button |
| Rotate Camera | Drag canvas, or `Q` / `R` | 1-finger drag |
| Zoom Camera | Mouse wheel | 2-finger pinch |
| Interact / Save | `E` or `Enter` | `USE` button or tap prompt |
| Dialogue Choices | Click or press `1`–`4` | Tap choice |
| Phone | `M` or `Tab` | `Phone` HUD button |
| Pause / Graphics / Year Jump | `Esc` or `P` | `Pause` HUD button |

---

## How to Run Locally

Because the app uses ES modules (`type="module"`), serve the folder over HTTP rather than opening `index.html` directly via `file://`:

```powershell
# Using Python 3
python -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8080/` in your browser.

*(Alternatively, use the VS Code **Live Server** extension: right-click `index.html` → **Open with Live Server**.)*

---

## Tools & Technologies Used

- **Three.js** (`v0.170.0`, vendored locally under `./vendor/three/`)
- **Antigravity**
- **Gemini**
- HTML5, CSS3, vanilla JavaScript (ES Modules), Canvas 2D, HTML5 Video, GLSL (`ShaderMaterial`), `localStorage`
- **Quaternius** CC0 3D character models & animation library (see [CREDITS.md](./CREDITS.md))

---

## Authors

- **Pegan Kanish P**
- **Krishnan S**
