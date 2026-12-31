# The code of HandeeScreen

The extension, the Windows program and the "try it" part of the website share one file, `handee.js`. The whiteboard is separate: all of it is in `../online/index.html`.

| File | |
|---|---|
| `handee.js` | all the tools |
| `link-extension.js`, `link-windows.js` | what is different in each version: saving, pictures for the magnifying glass, the mouse |
| `manifest.json`, `background.js` | the extension |
| `main.js`, `preload.js`, `win32.js`, `index.html`, `package.json` | the Windows program (Electron) |
| `extension-readme.txt`, `windows-readme.txt` | the README inside each download |
| `build.py`, `brand.mjs` | they put everything together |

## Build

```
python3 build.py             the extension, in ../download, and the copy of handee.js that the website uses
python3 build.py --windows   the Windows program too, in out/HandeeScreen-Windows.zip
```

It needs Python with Playwright and Chromium. The Windows program also needs Node, 7z, ImageMagick and internet, and it can be built on Linux.

Before a new version, change the number in `manifest.json`, `package.json` and `brand.mjs`.

The Windows program includes [Electron](https://www.electronjs.org/) and [Koffi](https://koffi.dev/), both under the MIT licence.
