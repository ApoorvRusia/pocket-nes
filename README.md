<div align="center">

# 🎮 Pocket NES

**Real 8-bit homebrew, playable in your browser. No downloads, no installs.**

[![Play it live](https://img.shields.io/badge/▶_PLAY_IT_LIVE-apoorvrusia.github.io%2Fpocket--nes-e60012?style=for-the-badge)](https://apoorvrusia.github.io/pocket-nes/)
[![GitHub Pages](https://img.shields.io/badge/hosted_on-GitHub_Pages-222222?style=for-the-badge&logo=github)](https://apoorvrusia.github.io/pocket-nes/)
[![No tracking](https://img.shields.io/badge/tracking-none-2ed573?style=for-the-badge)](#privacy-by-design)

![Pocket NES homage heroes](docs/assets/homage-heroes.webp)

</div>

I wanted a little arcade page of my own where I could try NES homebrew games —
the brilliant new games indie developers still make for a console from 1983 —
without installing an emulator or hunting down files. So I built one: pick a
cartridge off the shelf and it plays on the CRT, right in the tab. You can
also drop in your own `.nes` file; it never leaves your browser.

<details>
<summary><b>📸 See it in action — normal page, portrait full screen, landscape full screen</b></summary>

![Pocket NES views: normal page shelf, portrait fullscreen, landscape fullscreen](docs/assets/readme-views-sheet.jpg)

</details>

## What's on the shelf

| Game | Maker | How it plays here |
|---|---|---|
| **Super Tilt Bro** | sgadrat & contributors | ▶ Plays in-page (no-network UNROM build, compiled from the official WTFPL source) |
| **Lan Master** | Shiru | ▶ Plays in-page (public domain) |
| **Zooming Secretary** | Shiru + Alexei "PinWizz" Bespalko | ▶ Plays in-page (CC BY) |
| **Lawn Mower** | Shiru | ▶ Plays in-page (public domain) |
| **Chase** | Shiru | ▶ Plays in-page (public domain) |
| **Concentration Room** | Damian Yerrick | ▶ Plays in-page (GPL-3.0-or-later + author's iNES exception) |
| **Blade Buster** | High Level Challenge | Free from the maker → drop it in |
| **Alter Ego** | Shiru / Denis Grachev | Free from the maker → drop it in |
| **Böbl** | Morphcat Games | Free from the maker (needs FME-7 — use a desktop emulator) |
| **Spacegulls** | Morphcat Games | Free from the maker → drop it in |
| **Micro Mages** | Morphcat Games | Paid game, worth it → drop it in |

I only host a ROM file here when the maker's license or terms clearly allow
redistribution. Free-to-download is not the same as free-to-rehost, so the
rest link to the maker's own page — grab the game there, drop the `.nes` onto
the page, and it plays. Full per-game credits, licenses, and source links are
in [CREDITS.md](CREDITS.md) and on the page itself.

## Features

| | |
|---|---|
| 🕹️ **Instant play** | Click a shelf card, game boots on the CRT screen with scanlines |
| 🖼️ **Preview shelf** | Every card shows the game at a glance — real screenshots for playable games, full-bleed to the card's top and side edges with no inner frame, title and details padded below the art |
| 📼 **Bring your own cartridge** | Drop bar sits right above the shelf — drag & drop any `.nes` file, or tap to browse |
| ⌨️ **Keyboard** | Arrows = D-pad, `Z` = B, `X` = A, `Enter` = Start, `Shift` = Select, `P` = pause; player 2 on `WASD` + `F`/`G` — the keys are shown in chips right under the console on desktop, no scrolling to the footer to find them |
| 📱 **Touch** | Full-size D-pad buttons whose four cardinals stretch inward to meet at the center point — slide your thumb between directions without lifting, no dead center square — Start/Select, and big diagonal A/B buttons (B lower-left, A upper-right — slide your thumb between them without lifting, or roll into the wide A+B bridge between them to press both with one thumb; in portrait Select/Start and the D-pad toggle sit in one row hugging the screen at a fixed 10px gap on any phone height, with a clear gap above the play controls, so the D-pad and A/B get the whole width and grow bigger still) on phones and tablets — D-pad toggles 4-way / 8-way (corner buttons become diagonals for run-and-gun aim), choice remembered on the device; bright highlighter outlines and a static glow make every button pop against the era art, pressed buttons flare gold |
| 🎬 **Room-entry intro** | Page entry gives the era art a full-bleed moment — POCKET NES pops in arcade letters, INSERT COIN blinks, then the TV scales in and the controls and shelf settle (~1.25s total; tap anywhere to skip, never under reduced motion). The header stays compact so the TV arrives sooner, and the art paints static-frame-first so a cold cache never shows a blank page or a broken image |
| 🖼️ **Era artwork** | Original animated 8-bit hero artwork, bright and vivid behind the page and in full screen — the shelf has no panel box, so the small game cards float directly on the art with a translucent blurred backing (stronger on phones so the card text stays readable), and the drop zone and shelf heading float as pills — on phones the shelf narrows to a thinner centered column so more art shows on both sides — landscape on wider screens, dedicated portrait composition on phones |
| ⛶ **Big screen** | Full-screen and theater modes — on phones the TV goes edge-to-edge and sits higher in portrait with Select/Start and the D-pad toggle in a row hugging the screen at a fixed 10px gap on any phone height, a clear gap, then oversized play controls below, and fills the height in landscape with the D-pad / A-B split left and right, Select/Start up top clear of the D-pad, era artwork behind it, 4:3 kept, every control on-screen |
| 🔊 **Sound** | Original chiptune audio, mutable from the TV bar |
| 💾 **Save states** | Save/load a state in the tab — it lives in memory only and is gone when you close it |
| ⏸️ **Pause & reset** | From the TV bar, like a real console — the power and channel labels sit on one centered front-panel strip under the screen, with the pause, reset, sound, save, load, theater, and full-screen buttons centered in rows below it |

## Privacy by design

This page stores no information beyond your D-pad 4/8-way preference
(one `localStorage` value, written only when you toggle it). It's a fully static site: no backend, no
accounts, no analytics, no tracking, no session replay, and **zero external
requests** — the emulator, art, and games are all bundled in this repo and
served from the same origin. A cartridge you drop in lives only in your
browser's memory for the session; it is never uploaded and never persisted
anywhere. Close the tab and everything is gone.

## Also in the box

- **[JSNES](https://github.com/bfirsh/jsnes) 3.1.0** (Apache License 2.0) does
  the emulation, bundled locally in `docs/vendor/` with its license text.
- The background is original pixel art created for this page — an animated
  crowd of homage heroes on wider screens, and a dedicated portrait 8-bit
  lineup on phones (both animated, with static frames under
  `prefers-reduced-motion`). No franchise characters, no borrowed art.
- System fonts only, `prefers-reduced-motion` respected (static art
  frame, no entry intro).
- Pocket NES is a fan-made player and is not affiliated with Nintendo.

## Run it locally

```bash
git clone https://github.com/ApoorvRusia/pocket-nes.git
cd pocket-nes/docs
python3 -m http.server 8000
# open http://localhost:8000
```

## Roadmap

Later, in no fixed order — each lands through its own PR:

- **In-browser patcher** — drop your own ROM plus a fan patch (`.ips` / `.bps` /
  `.ups`), and the page applies the patch locally in the tab and plays the
  result. Nothing is uploaded; the base game always comes from the player.
- **Pocket Retro (multi-console)** — more systems on one page (SNES and GBA
  first), only after a layout is picked that keeps one console in focus at a
  time instead of crowding everything together.
- **Two-player netplay** — play with someone on a different machine, with a
  phone-as-controller option.

## Makers

If you made one of these games and want it added, changed, credited
differently, or removed, open an issue — I'll sort it out. And thank you for
keeping the NES alive. 🕹️
