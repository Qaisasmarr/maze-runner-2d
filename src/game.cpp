#include "maze.hpp"

namespace {
Maze board{};
int player, moves, collected;
int gems[3], shortcuts[3];
constexpr int steps[] = {-Maze::width, 1, Maze::width, -1};

// Maximize distance to the closest existing landmark, including both endpoints.
void placeGems() {
    int nearest[Maze::size], distance[Maze::size];
    board.distances(Maze::start, nearest);
    int landmark = Maze::exit;
    for (int& gem : gems) {
        board.distances(landmark, distance);
        int best = -1;
        for (int i = 0; i < Maze::size; ++i) {
            if (distance[i] < nearest[i]) nearest[i] = distance[i];
            if (nearest[i] > best) {
                best = nearest[i];
                gem = i;
            }
        }
        landmark = gem;
    }
}

// Choose shortcut walls that cut long detours near their corresponding gem.
void placeShortcuts() {
    for (int i = 0; i < 3; ++i) {
        int distance[Maze::size];
        board.distances(gems[i], distance);
        int best = -10000;
        shortcuts[i] = -1;
        for (int wall = 0; wall < Maze::size; ++wall) {
            if (!board.divider(wall)) continue;
            bool used = false;
            for (int j = 0; j < i; ++j) used |= shortcuts[j] == wall;
            if (used) continue;
            int step = board.floor[wall - 1] ? 1 : Maze::width;
            int a = distance[wall - step], b = distance[wall + step];
            if (a > b) { int temp = a; a = b; b = temp; }
            int benefit = b - a - 2;
            if (benefit > 0 && benefit - a > best) {
                best = benefit - a;
                shortcuts[i] = wall;
            }
        }
    }
}
}

// The browser and native tests use the same small C interface.
extern "C" {
void beginLevel(unsigned seed, int level) {
    if (level < 1 || level > 5) level = 1;
    board.generate(seed, 17 - 3 * level);
    player = Maze::start;
    moves = collected = 0;
    placeGems();
    placeShortcuts();
}

int columns() { return Maze::width; }
int rows() { return Maze::height; }
int position() { return player; }
int crystals() { return collected; }
int moveCount() { return moves; }
int finished() { return collected == 3 && player == Maze::exit; }

// 0 wall, 1 floor, 2 crystal, 3 exit. The locked exit is walkable.
int tile(int cell) {
    if (cell < 0 || cell >= Maze::size || !board.floor[cell]) return 0;
    if (cell == Maze::exit) return 3;
    for (int gem : gems) if (gem == cell) return 2;
    return 1;
}

int walk(int direction) {
    if (direction < 0 || direction > 3 || finished()) return 0;
    int next = player + steps[direction];
    if (!board.floor[next]) return 0;
    player = next;
    ++moves;
    for (int i = 0; i < 3; ++i) {
        if (gems[i] != player) continue;
        gems[i] = -1;
        ++collected;
        if (shortcuts[i] >= 0) board.floor[shortcuts[i]] = true;
    }
    return 1;
}

int hint() {
    if (finished()) return -1;
    int distance[Maze::size];
    board.distances(player, distance);
    int target = Maze::exit;
    if (collected < 3) {
        int best = Maze::size;
        for (int gem : gems) {
            if (gem >= 0 && distance[gem] < best) {
                best = distance[gem];
                target = gem;
            }
        }
    }
    while (distance[target] > 1) {
        for (int step : steps) {
            if (distance[target + step] == distance[target] - 1) {
                target += step;
                break;
            }
        }
    }
    for (int d = 0; d < 4; ++d) if (player + steps[d] == target) return d;
    return -1;
}
}
