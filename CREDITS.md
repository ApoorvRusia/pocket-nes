# Credits, licenses, and sources

Every game on the Pocket NES shelf is homebrew, released by its maker. A ROM
file is hosted in this repo **only** where the maker's license or terms
clearly permit redistribution. Everything else is a link card to the maker's
own page: download it there, drop the `.nes` onto the page, and it plays in
your browser. Nothing a visitor drops in is uploaded or stored anywhere.

## Hosted here (play in-page)

### Super Tilt Bro — Sylvain Gadrat (sgadrat) and contributors
- License: WTFPL v2. The author has stated publicly that redistribution is
  fine. Some character sprites/music carry CC-BY/CC-BY-SA credits upstream;
  see the source repo for the full contributor credits.
- Source: https://github.com/sgadrat/super-tilt-bro
  (built from commit `b132fd25add46f816e04be64c434386743b84b8b`)
- Maker's page: https://sgadrat.itch.io/super-tilt-bro
- Build hosted here: `tilt_no_network_unrom_(E).nes` (mapper 2 / UNROM),
  compiled from the official source with the project's own `build.sh`. The
  itch.io build is mapper 30 (UNROM-512) and the default build targets the
  RAINBOW mapper; neither runs in JSNES, which is why this variant is hosted.
- File: `docs/roms/super-tilt-bro.nes`
  sha256 `6f80d56ce0b242a4faceafafea321feb1c364ab8e7937646e8580ae9289a4ec3`

### Lan Master — Shiru (2011)
- License: public domain — "free of charge, released into Public Domain"
  (game manual).
- Source: https://shiru.untergrund.net/files/nes/lan_master.zip
  via https://shiru.untergrund.net/software.shtml
- File: `docs/roms/lan-master.nes` (mapper 0)
  sha256 `becfeafb80479c330333c9e9385417f68f3c88e85443dfb37b05ae9283f3ea45`

### Zooming Secretary — Shiru + Alexei "PinWizz" Bespalko (2011)
- License: Creative Commons Attribution (CC BY) — "CC BY 2011 Alexei
  Bespalko and Shiru" (game manual). Credit both makers.
- Source: https://shiru.untergrund.net/files/nes/zooming_secretary.zip
  via https://shiru.untergrund.net/software.shtml
- File: `docs/roms/zooming-secretary.nes` (mapper 0)
  sha256 `315adee10052367298959d55256e9f2621381da9f7c839f50832e13516b61770`

### Lawn Mower — Shiru (2011)
- License: public domain — "free of charge, released into Public Domain"
  (game manual).
- Source: https://shiru.untergrund.net/files/nes/lawn_mower.zip
  via https://shiru.untergrund.net/software.shtml
- File: `docs/roms/lawn-mower.nes` (mapper 0)
  sha256 `181ef3ff1769a85ae98736e02809e65e5d758b453ebb43ec4b9fe60c93ad224c`

### Chase — Shiru (2012)
- License: public domain.
- Source: https://shiru.untergrund.net/files/nes/chase.zip
  via https://shiru.untergrund.net/software.shtml
- File: `docs/roms/chase.nes` (mapper 0)
  sha256 `e32a445436b916835547c9716d8f461bcbbf3f3edd87f68116bbc7eb2108e3c0`

### Concentration Room — Damian Yerrick (2010)
- License: GPL-3.0-or-later with the author's special exception: "you may
  copy and distribute exact copies of the program, as published by Damian
  Yerrick, in iNES or UNIF executable form without source code." Source:
  https://github.com/pinobatch/croom-nes
- Source: the author's own release build,
  https://github.com/pinobatch/croom-nes/releases/download/v0.02a/croom.nes
- File: `docs/roms/concentration-room.nes` (mapper 0)
  sha256 `2ce17df1ad66a8a0533c0a8739f5b5ebe275c264924bbe350c42c5ac0394f20e`

## Link cards (not hosted here)

### Blade Buster — High Level Challenge
- Free download from the maker; no redistribution license is stated on the
  official page, so the ROM is not hosted here.
- Maker's page: http://hlc6502.web.fc2.com/Bbuster.htm
- Mapper 4 (MMC3) — drop the `.nes` in and it plays here.

### Alter Ego — Shiru (NES), Denis Grachev (original design), Kulor (music)
- Freeware, but the makers never negotiated an exact license, so the ROM is
  not hosted here.
- Maker's page: https://shiru.untergrund.net/software.shtml
- Mapper 0 — drop the `.nes` in and it plays here.

### Böbl — Morphcat Games
- Free (name-your-price) from the maker; no redistribution grant, so the ROM
  is not hosted here.
- Maker's page: https://morphcatgames.itch.io/bobl
- Mapper 69 (FME-7) with 32 KB battery SRAM — JSNES does not support this
  mapper, so play it in a desktop emulator such as Mesen or FCEUX.

### Spacegulls — Morphcat Games
- Free (name-your-price) from the maker; no redistribution grant, so the ROM
  is not hosted here.
- Maker's page: https://morphcatgames.itch.io/spacegulls
- Mapper 2 (UxROM) — drop the `.nes` in and it plays here.

### Micro Mages — Morphcat Games
- A paid game; there is no free demo. Not hosted here.
- Maker's page: https://morphcatgames.itch.io/micromages
- Mapper 0 — buy it, drop the `.nes` in, and it plays here.

## Emulator and art

- **JSNES 3.1.0** by Ben Firshman and contributors, Apache License 2.0,
  bundled unmodified in `docs/vendor/` (license text:
  `docs/vendor/JSNES-LICENSE.txt`). Source: https://github.com/bfirsh/jsnes
  Supported mappers: 0, 1, 2, 3, 4, 5, 7, 9, 11, 34, 38, 66, 71, 79, 94,
  118, 119, 140, 180, 240, 241.
- Background art is original pixel art created for this page — generic
  8-bit hero archetypes, no franchise characters. Wider screens use the
  animated homage heroes (`docs/assets/homage-heroes-anim.webp`, with
  `docs/assets/homage-heroes.webp` as the reduced-motion static frame);
  phones use the dedicated portrait composition
  (`docs/assets/nes-phone-anim.webp`, with `docs/assets/nes-phone.webp`
  as the reduced-motion static frame).
- Shelf preview images (`docs/assets/previews/`):
  - Super Tilt Bro, Lan Master, Zooming Secretary, Lawn Mower, Chase, and
    Concentration Room: real gameplay screenshots captured by running the
    bundled ROMs above in JSNES — same licenses as the games themselves.
  - Blade Buster, Alter Ego, Böbl, Spacegulls, and Micro Mages: original
    pixel-art illustrations created for this page, evoking each game's
    genre. They are **not** screenshots and not the makers' artwork or
    sprites, since those ROMs are not hosted here.

Pocket NES is a fan-made player and is not affiliated with Nintendo.
