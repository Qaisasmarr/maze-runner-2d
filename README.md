# Maze Runner 2D

[Play in your browser](https://qaisasmarr.com/maze-runner-2d/) · [Game tests](https://github.com/Qaisasmarr/maze-runner-2d/actions/workflows/check.yml)

Guide a fox through five mazes. Pick up three crystals to unlock the portal in the bottom-right corner. Watch the walls when you collect a crystal. A shortcut can open nearby.

The first campaign uses a fixed seed so you can compare routes. Finish level five and choose **New run** for a fresh set of mazes. Your fastest full run stays in this browser.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Arrow keys or WASD | Swipe or use the directional pad |
| Show the next step | H | Hint |
| Pause or resume | P or Escape | Pause or Resume |
| Restart the current level | R | Circular arrow |
| Toggle sound | M | Speaker |

The clock starts on your first successful move. Restarting a level resets its time and preserves completed levels. Pausing or switching tabs stops the clock.

## How it works

- [Maze generation](src/maze.hpp) uses iterative randomized depth-first search. Carving a spanning tree makes every room reachable. Opening extra walls creates alternate paths. Later levels have fewer of these openings.
- [Game logic](src/game.cpp) spreads the crystals out by choosing the tile farthest from its nearest landmark. A breadth-first search finds the next step toward the closest remaining crystal or the exit. It optimizes one destination at a time, so you can beat the hint system by planning the entire trip.
- [Browser client](docs/game.js) sends movement requests to the C++ engine compiled to WebAssembly. JavaScript handles the canvas, audio, input and clock. The environment and sprites are drawn with [Canvas](docs/art.js) without external assets.

## Run locally

The compiled game is checked in. With Python 3, run this from the repository root and open [localhost:8000](http://localhost:8000).

```sh
python3 -m http.server 8000 --directory docs
```

## Build and test

Native tests require a C++17 compiler and Make. The browser build uses Zig 0.13.0 as a C++ cross-compiler. Node.js runs the WebAssembly tests.

```sh
make test
make -B web
node tests/web.cjs
```

If Zig is unavailable on your PATH, use the Python package in a virtual environment.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install ziglang==0.13.0
make -B web ZIG="python -m ziglang"
```

The native tests check 1,000 generated mazes and solve 1,000 games. The browser module test solves another 250 games. GitHub Actions rebuilds the module and checks it against the shipped file. Commit the rebuilt `docs/game.wasm` alongside engine changes. GitHub Pages serves `docs/` from `main`.
