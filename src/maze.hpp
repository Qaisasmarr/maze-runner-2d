#pragma once

// Odd coordinates are rooms. Removing the tile between two rooms connects them.
struct Maze {
    static constexpr int width = 25, height = 15, size = width * height;
    static constexpr int start = width + 1, exit = size - width - 2;
    bool floor[size]{};
    unsigned state;

    unsigned pick(unsigned count) {
        state ^= state << 13;
        state ^= state >> 17;
        state ^= state << 5;
        return state % count;
    }

    static bool inside(int i) {
        return i > width && i < size - width && i % width > 0 && i % width < width - 1;
    }

    // A dividing wall has a passage on both sides along exactly one axis.
    bool divider(int i) const {
        if (!inside(i) || floor[i]) return false;
        bool horizontal = floor[i - 1] && floor[i + 1];
        bool vertical = floor[i - width] && floor[i + width];
        return (horizontal && !floor[i - width] && !floor[i + width]) ||
               (vertical && !floor[i - 1] && !floor[i + 1]);
    }

    void generate(unsigned seed, int loops) {
        state = seed ? seed : 1;
        for (bool& tile : floor) tile = false;
        int stack[size], depth = 1;
        stack[0] = start;
        floor[start] = true;
        const int offsets[] = {-width, 1, width, -1};
        while (depth) {
            int here = stack[depth - 1];
            int options[4], count = 0;
            for (int d : offsets) {
                int next = here + 2 * d;
                if (inside(here + d) && inside(next) && !floor[next])
                    options[count++] = d;
            }
            if (!count) {
                --depth;
                continue;
            }
            int step = options[pick(count)];
            floor[here + step] = floor[here + 2 * step] = true;
            stack[depth++] = here + 2 * step;
        }

        // Keep alternate routes so the player can plan a circuit.
        for (int i = 0; loops > 0 && i < size * 4; ++i) {
            int cell = pick(size);
            if (divider(cell)) {
                floor[cell] = true;
                --loops;
            }
        }
    }

    // Breadth-first distances also form a downhill path for the hint system.
    void distances(int origin, int* distance) const {
        int queue[size], head = 0, tail = 0;
        for (int i = 0; i < size; ++i) distance[i] = -1;
        queue[tail++] = origin;
        distance[origin] = 0;
        const int offsets[] = {-width, 1, width, -1};
        while (head < tail) {
            int current = queue[head++];
            for (int step : offsets) {
                int next = current + step;
                if (floor[next] && distance[next] < 0) {
                    distance[next] = distance[current] + 1;
                    queue[tail++] = next;
                }
            }
        }
    }
};
