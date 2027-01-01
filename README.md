# Pip-Twist

An idle clicker game for the Pip-Boy 3000 Mk V: twist the cap off a bottle, pop it and stack your caps. Unofficial fan project.

![Pip-Twist screens](screenshots/screens.png)

<sub>Screens taken from an emulator on a computer, not from a real Mk V.</sub>

> **v1.0.0.** Earlier builds opened on the author's Pip-Boy 3000 Mk V, but without colour. The memory fix for that has **only been run in an emulator on a computer**, not yet on a real Mk V. Please check the colour caps and bottle, the sounds, the wheel, and EXIT GAME, sleep and power off. If something goes wrong, please open an issue with a photo or the console log.

## Info

| | |
| --- | --- |
| **Name** | Pip-Twist |
| **Version** | v1.0.0 |
| **Author** | LlamaYeYe |
| **Device** | Pip-Boy 3000 Mk V |
| **Pip-Boy 3000a version** | [Pip-Twist-3000a](https://github.com/LlamaYeYe/Pip-Twist-3000a) |

## Description

Twist the cap off a bottle seen from above. When it pops, it flies off and you earn caps. Spend them on better drinks, on twisters that open bottles for you, and on upgrades. It is a long game on purpose, so save your stash and come back to it.

Pick **PLAY**, then one of two modes. Each has its own bottle, its own eight caps and its own saved game:

- **Nuka-Cola**
- **Sunset Sarsaparilla**

### Drinks

Buying the next drink puts a new cap on the bottle. Every cap then pays more, and takes one more turn to open.

| # | Nuka-Cola | Sunset Sarsaparilla | Price in caps |
| --- | --- | --- | --- |
| 1 | Nuka-Cola Classic | Sunset Sarsaparilla | Free |
| 2 | Nuka-Cola Victory | High Noon | 1,000 |
| 3 | Nuka-Cola Quartz | Moonlight | 15,000 |
| 4 | Nuka-Orange | Prickly Pear | 200,000 |
| 5 | Nuka-Grape | Honey Ginger | 3,000,000 |
| 6 | Nuka-Cola Cranberry | Butterscotch | 8,000,000 |
| 7 | Nuka-Cherry | Peach Cobbler | 20,000,000 |
| 8 | Nuka-Cola Quantum | Blackberry | 50,000,000 |

### Twisters

Each flavor has twisters you can buy (**Nuka-Twist** or **Sunset-Twist Upgrades**). They open caps for you, also while you are in the menus, as long as the game is open. A flavor's twisters stay locked until you have bought that drink's cap. Better flavors and more twisters turn faster.

### Bottle upgrades

Bought once each.

| Nuka-Cola | Sunset Sarsaparilla | What it does | Price in caps |
| --- | --- | --- | --- |
| Pop the Top, Never Stop | Draw Quick, Pop Slick | Your own pops pay x2 | 1,000 |
| Bubble Trouble, Caps Galore | Tenth Time's a Gold Mine | Every 10th pop you help with pays x10 | 5,000 |
| Sleep Tight, Caps All Night | Campfire Bright, All Night | Twister pops pay +50% | 30,000 |
| Bulk and Buck, Double Luck | Haul and Trade, Double Paid | Twister pops pay x2 | 300,000 |
| Glitz and Fizz | Spurs and Sparkle | Sparkles around the cap (looks only) | 1,000,000 |
| Quantum Leap, Caps Heap | Sunset Gold, Caps Untold | All caps you earn +25% | 25,000,000 |

### Saving and sound

- Only **SAVE GAME** saves. Leaving the game, or going to the main menu, does not, and the game warns you first.
- **LOAD GAME** brings back your save. **NEW GAME** starts over and keeps the save until you save over it.
- **SOUND** has sound on or off, the fizz pop volume, the interface volume and a preview.

## Controls

| Input | Action |
| --- | --- |
| Left wheel (turn) on the bottle | Twists the cap off. Either direction works. |
| Left wheel (press) on the bottle | Opens the menu. |
| Left wheel (turn) in menus | Moves the highlight. |
| Left wheel (press) in menus | Picks the highlighted row. |
| Left wheel (hold) in menus | Goes back one step. |
| Torch button | Still changes the screen's brightness. |
| Other wheel | Does nothing. |

## Install

1. On this page, press **Code**, then **Download ZIP**, and unzip it.
2. Copy the `APPINFO` and `USER` folders onto the SD card, adding to the folders already there. Copy all of the files. Do not replace the whole `USER` folder: that would remove your other apps.
3. Open it from **INV > APPS > Pip-Twist**.

- **Updating:** keep `SAVE.JSON`, `SUNSET.JSON` and `VOLUME.CFG` in `USER/PIP_TWIST`. They are your saved games and volume.
- **Removing:** delete `USER/PIP_TWIST`, `USER/piptwist.js` and `APPINFO/piptwist.info`. Your saves go with the folder.

## Colour screen

The bottle caps are drawn in their own true colours. Everything else stays the Pip-Boy's own colour. The picture is 400 x 300, centred on the 480 x 320 screen. The Pip-Boy's normal screen has four shades of one colour, so the game sends its picture to the LCD itself with a small piece of compiled C code, `USER/PIP_TWIST/COLOR.BIN`. Its source is [`CAPCOLOR.c`](CAPCOLOR.c) in this repo. It never touches the LCD timing register and never writes flash.

- **If colour cannot start,** the game plays in one colour and the main menu says **NO COLOR** and why.
- **If the Pip-Boy froze while the game was opening,** open it again: it will be in one colour and say **DELETE COLOR.TRY**. Delete `USER/PIP_TWIST/COLOR.TRY` to try colour again.
- **To turn colour off,** delete `USER/PIP_TWIST/COLOR.BIN`.

## Memory

The game writes nothing to the Pip-Boy's own storage. If memory is short when it opens, it puts the Pip-Boy's own menus away to make room. **EXIT GAME** then restarts the Pip-Boy to bring them back, and so does waking it from sleep. If there is still not enough, it says **NOT ENOUGH MEMORY** and a number: please send a photo of that, then press the left wheel.

## What is in this repo

| Path | What it is |
| --- | --- |
| `APPINFO/` | What the Pip-Boy reads to list the game |
| `USER/PIP_TWIST/`, `USER/piptwist.js` | The game: code, pictures, sounds and its launcher, as they go on the card |
| `CAPCOLOR.c` | Source of `COLOR.BIN` (built with clang `-Oz` for Cortex-M4) |
| `SOURCE/` | The game's readable TypeScript source. Not needed on the card |
| `screenshots/` | Pictures for this page. Not needed on the card |

## Credits

- The way the native code is loaded and called follows [PipStream](https://github.com/AidansLab/PipStreamApp) by Aidan Lee-Calamera ([@AidansLab](https://github.com/AidansLab)). Writing the picture straight to the LCD is his method too (PipStream, PIPDEC.c; Atomic GB and GBC use it as well).
- Making room for the game follows Piptris in [CodyTolene's pip-boy-3000-mk-v-apps](https://github.com/CodyTolene/pip-boy-3000-mk-v-apps) (MIT).

## Disclaimer

Pip-Twist is an unofficial, non-commercial fan project. Fallout, Pip-Boy, Nuka-Cola, Sunset Sarsaparilla and related names are trademarks of Bethesda Softworks and ZeniMax Media. The Pip-Boy 3000 Mk V hardware is made by The Wand Company. This project is not affiliated with, endorsed by or sponsored by Bethesda, ZeniMax or The Wand Company.
