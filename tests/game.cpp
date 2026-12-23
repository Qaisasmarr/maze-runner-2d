#include <cassert>
#include <iostream>
#include "../src/game.cpp"

void checkLockedPortal() {
    beginLevel(143, 1);
    constexpr int right = 1, down = 2;
    auto move = [](int direction, int tiles) {
        for (int i = 0; i < tiles; ++i) {
            int moved = walk(direction);
            assert(moved);
        }
    };

    // The top corridor in the first maze bypasses all three crystals.
    move(right, 20);
    move(down, 4);
    move(right, 2);
    move(down, 8);
    assert(position() == Maze::exit && crystals() == 0);
    assert(!finished());

    // The player can still follow a hint back out of the portal.
    int direction = hint();
    assert(direction >= 0 && direction < 4);
    move(direction, 1);
    assert(position() != Maze::exit);
}

void checkRestart() {
    constexpr unsigned seed = 143;
    beginLevel(seed, 1);
    int original[Maze::size];
    for (int i = 0; i < Maze::size; ++i) original[i] = tile(i);

    // This crystal opens a shortcut. Restarting must put the wall back.
    while (crystals() == 0) {
        assert(moveCount() < Maze::size);
        int direction = hint();
        assert(walk(direction));
    }
    bool opened = false;
    for (int i = 0; i < Maze::size; ++i) {
        if (original[i] == 0 && tile(i) == 1) opened = true;
    }
    assert(opened);

    beginLevel(seed, 1);
    assert(position() == Maze::start);
    assert(moveCount() == 0 && crystals() == 0 && !finished());
    for (int i = 0; i < Maze::size; ++i) assert(tile(i) == original[i]);
}

int main() {
    checkLockedPortal();
    checkRestart();
    for (int level = 1; level <= 5; ++level) {
        for (unsigned seed = 1; seed <= 200; ++seed) {
            beginLevel(seed, level);
            assert(!walk(0) && !walk(3) && !walk(-1) && !walk(4));
            assert(moveCount() == 0 && crystals() == 0);
            int count = 0;
            for (int j = 0; j < columns() * rows(); ++j) count += tile(j) == 2;
            assert(count == 3);
            while (!finished()) {
                int before = crystals();
                int direction = hint();
                assert(walk(direction));
                assert(moveCount() < 4 * Maze::size);
                assert(crystals() == before || crystals() == before + 1);
            }
            assert(tile(position()) == 3 && crystals() == 3);
            assert(hint() == -1 && !walk(3));
        }
    }
    std::cout << "1,000 games solved using hints across all five levels\n";
}
