CXXFLAGS = -std=c++17 -Wall -Wextra -Werror -O2
ZIG ?= zig
EXPORTS = beginLevel columns rows position crystals moveCount finished tile walk hint

.PHONY: test web serve
test:
	mkdir -p build
	$(CXX) $(CXXFLAGS) tests/maze.cpp -o build/maze-test
	$(CXX) $(CXXFLAGS) tests/game.cpp -o build/game-test
	./build/maze-test
	./build/game-test

web: docs/game.wasm
docs/game.wasm: src/game.cpp src/maze.hpp Makefile
	$(ZIG) c++ -target wasm32-freestanding -std=c++17 -Oz -nostdlib -fno-exceptions -fno-rtti -fno-stack-protector \
	  -Wl,--no-entry $(foreach fn,$(EXPORTS),-Wl,--export=$(fn)) src/game.cpp -o $@
	chmod 644 $@

serve: web
	python3 -m http.server 8000 --directory docs
