#include "../src/maze.hpp"
#include <cassert>
#include <iostream>

int main() {
    for (unsigned seed = 0; seed < 1000; ++seed) {
        Maze maze;
        maze.generate(seed, seed % 16);
        int distance[Maze::size];
        maze.distances(Maze::start, distance);
        assert(distance[Maze::exit] > 0);
        for (int p = 0; p < Maze::size; ++p) {
            if (!Maze::inside(p)) assert(!maze.floor[p]);
            if ((p % Maze::width) % 2 && (p / Maze::width) % 2)
                assert(maze.floor[p]);
            assert(maze.floor[p] == (distance[p] >= 0));
        }
    }
    std::cout << "1,000 connected mazes with closed borders\n";
}
