# Maze Runner 2D

[Play Maze Runner](https://qaisasmarr.com/maze-runner-2d/)

Collect all three crystals, then head for the portal in the bottom right. Keep an eye on the walls after each pickup. Sometimes a shortcut opens up behind you.

**Can you finish level 3 in 92 moves?** Following every hint takes 102. The hint picks the closest crystal each time, so changing the order can save you a trip across the maze.

Use WASD or the arrow keys to move. On a phone, swipe or use the D-pad. Press **H** for a hint, **R** to retry the level, **P** to pause and **M** to mute.

The first five mazes are the same for everyone. Choose **New run** after level 5 to get a different set.

## Run it locally

The repo includes the compiled game. From the project folder, run

```sh
python3 -m http.server 8000 --directory docs
```

Then open [localhost:8000](http://localhost:8000).

## Changing the game

The [maze generator](src/maze.hpp) and [game rules](src/game.cpp) are C++17. The browser runs that code as WebAssembly. [JavaScript](docs/game.js) handles input, sound and the clock, and [Canvas](docs/art.js) draws the maze.

If you change the C++ code, rebuild with Zig 0.13.0 and commit the updated `docs/game.wasm` alongside your changes.

```sh
make test             # Run the C++ tests
make -B web           # Rebuild game.wasm
node tests/web.cjs    # Play through 250 mazes using hints
```
