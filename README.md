# Duality — Connect the Dots

A two-player hidden-picture game where every truth shared by one partner and guessed right by the other connects a glowing constellation dot—revealing a full-color hidden illustration when complete.

## Features
- **Two-Phase Duality Loop**:
  1. **Answer Secretly**: Player 1 answers curated (or custom) personal questions—each answer seals one star node.
  2. **Guess & Connect**: Player 2 guesses Player 1's choices; each match draws an animated line connecting the next dot.
  3. **Grand Reveal**: Completing the constellation unlocks the full hidden illustration, Duality Sync %, rank, and an answer recap + downloadable SVG keepsake.
- **6 Hidden Picture Designs** (+ **Mystery Mode** to hide design names):
  - Origami Fox
  - Duality Heart
  - Midnight Sailboat
  - Cosmic Butterfly
  - Starbound Rocket
  - Starlight Lantern
- **3 Difficulty Levels**:
  - **Easy (8 Dots)**: Lighthearted prompts, 3 choices, in-place retries, and 1 hint.
  - **Medium (12 Dots)**: Thoughtful prompts, 4 choices, 1 hint, and a Second Chance redemption round.
  - **Hard (16 Dots)**: Deep prompts, 5 choices, no hints, hidden dot numbers, and a redemption round.
- **Two Play Modes**:
  - **Pass & Play**: Single device with a privacy handoff screen (works offline even by opening `index.html` directly).
  - **Two Devices (Live Room)**: Sync across two browsers/devices on the same network using a 4-letter Room Code via `server.py`.

## Quick Start

### Option 1: Pass & Play (Zero Setup)
Open `index.html` in any modern web browser.

### Option 2: Local Server (Enables Two-Device Live Rooms)
```bash
python server.py
```
Then open `http://localhost:8000` in your browser.

## Run Tests
```bash
python -m unittest discover -s tests -v
```
