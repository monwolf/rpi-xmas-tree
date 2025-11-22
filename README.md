# rpi-xmas-tree

Draws a Christmas tree using Node.js directly to the Linux framebuffer (e.g. on a Raspberry Pi).

## Requirements
- Raspberry Pi / Linux with framebuffer device available at `/dev/fb0`
- Node.js (recommended: v18+; if native modules fail try Node 20)
- npm
- g++ with C++20 support (recommended g++-12 or newer)

## Installation
1. Clone the repository:
   git clone <repo> && cd rpi-xmas-tree

2. Install dependencies:
   npm install

If installation fails when compiling native modules (node-gyp), set the C++ compiler and flags for C++20 before rebuilding/reinstalling:

```bash
export CXX=/usr/bin/g++-12
export CXXFLAGS="-std=gnu++20"

# rebuild an affected module (example: mmap-io)
npm rebuild --build-from-source mmap-io

# or reinstall dependencies
npm install
```

## Running
You will likely need permission to access `/dev/fb0`:

```bash
sudo node index.js
```

Alternatively add your user to the group that has framebuffer access or adjust device permissions carefully.

## Usage
- The program draws the tree, star, gifts and ground, and animates blinking lights.
- Configure parameters (number of lights, speed, colors) in `index.js` and `paint.js`.

## Troubleshooting
- Compilation errors: verify `g++ --version` is >= 12 and export CXX/CXXFLAGS as shown above.
- Node native API (V8/NAN) errors: try Node 20 LTS via `nvm`.
- Permission errors writing to `/dev/fb0`: run with sudo or adjust permissions.

## Notes
- This project writes directly to the framebuffer; use with care on production systems.
- Tweak sizes, positions and colors in `paint.js` to suit your display.