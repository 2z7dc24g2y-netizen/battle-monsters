clang --target=wasm32 -O3 -ffast-math -fno-builtin -msimd128 -nostdlib -Wl,--no-entry -Wl,--export-dynamic -Wl,-z,stack-size=262144 -o core.wasm core.c
