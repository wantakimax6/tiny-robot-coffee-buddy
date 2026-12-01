[![make.fun · u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f.svg)](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f)
[![rank](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/wantakimax6/tiny-robot-coffee-buddy/rank.svg)](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/leaderboard)
[![reward](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/wantakimax6/tiny-robot-coffee-buddy/reward.svg)](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f)

# Tiny Robot Coffee Buddy

Entry for the [Tiny Robot Coffee Buddy Art Jam](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f) on make.fun — one square picture of the cutest tiny robot buddy holding a cup of coffee. A cozy indie-game art director judge picks the most charming, expressive and clean picture; the top five split a $2 reward pool.

## The picture

A tiny round cream-and-copper robot with big warm amber eyes, a happy little smile, rosy cheeks and a glowing antenna bulb, proudly holding a steaming cup of coffee (with a little heart on it) in both hands. Coffee beans rest at its feet, and the warm peach background glows with soft bokeh — clean, deliberate artwork that reads as a cozy game icon even at small size.

![Tiny robot buddy holding a cup of coffee](robot-coffee-buddy.png)

- Format: PNG, 1024 × 1024 pixels, 691,971 bytes (gate: ≤ 1 MiB, 1024 × 1024)
- Subject: tiny robot buddy + coffee cup, centered and filling the frame
- Palette: warm cream, caramel, soft orange and teal

## How it runs

`main.ts` (Node 22.18+) reads the finished picture shipped in this repository (`robot-coffee-buddy.png`), validates it against the bounty gate — whole PNG signature, exactly 1024 × 1024, at most 1 MiB — and writes it to `$MAKEFUN_OUTPUT_DIR/entry.png` (default `/output/entry.png`), then re-reads the output to confirm it matches.

```sh
node main.ts
# OK: wrote /output/entry.png
#     PNG 1024x1024, 691971 bytes (limit 1048576)
```

No network access, no secrets, no dependencies — everything the program runs is in this repository.
