#include <cassert>
#include <iostream>
#include "../src/game.cpp"

int main() {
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
