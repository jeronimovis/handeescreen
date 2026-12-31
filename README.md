<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo/handeescreen-dark.svg">
    <img src="assets/logo/handeescreen-light.svg" alt="HandeeScreen" width="460">
  </picture>
</p>

A big pointing hand, a pen, a highlighter, a red pen for corrections and a magnifying glass, over anything you share on a call. Free, for the browser and for Windows.

**[Visit the website and try it](https://jeronimovis.github.io/handeescreen/)**

![A spreadsheet with one cell boxed in red, a handwritten note, an arrow and the blue hand pointing at it](assets/images/windows.webp)

## Get it

| | Where it works | |
|---|---|---|
| **Windows program** | Over your whole screen, on Windows 10 and 11 | [Download (142 MB)](https://github.com/jeronimovis/handeescreen/releases/latest/download/HandeeScreen-Windows.zip) |
| **Browser extension** | Over any web page, in Chrome and Edge | [Download (100 KB)](https://jeronimovis.github.io/handeescreen/download/handeescreen-extension.zip) |
| **Whiteboard** | On a clean notebook page, in any modern browser | [Open it](https://jeronimovis.github.io/handeescreen/online/) |

## Install the extension

1. Unzip the file and put the folder somewhere permanent, such as Documents. The browser reads the extension from there every time.
2. Type `chrome://extensions` in the address bar, or `edge://extensions` in Edge.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and choose the `handeescreen-extension` folder.
5. Open a web page and click the blue icon, or press **Alt+Shift+H**.

The `README.txt` inside the folder has more detail: how to keep the icon in sight, how to update it, and what to do if something goes wrong.

## Start the Windows program

1. Unzip the file and put the folder somewhere permanent.
2. Open `HandeeScreen.exe`. If a blue warning appears, click **More info** and then **Run anyway**. Windows shows it for programs without a paid certificate.
3. Press **Ctrl+Alt+H** to turn the tools on and off.

Right-click the icon by the clock to choose other keys, set the working area, or have it ready every time Windows starts.

## Sharing your screen

- **Windows program:** share a portion of the screen in Zoom, or your whole screen. Click *Working area* in the bar and draw a frame over the part you share. The bar moves outside it.
- **Extension and whiteboard:** share the browser window, the tab or the screen.

## Keys

| | | | | | |
|---|---|---|---|---|---|
| Pointer | **H** | Pen | **P** | Highlighter | **M** |
| Text | **T** | Red pen | **X** | Box, oval | **B**, **O** |
| Arrow, line | **A**, **L** | Eraser | **E** | Move things | **S** |
| Curtain | **C** | Undo | **Ctrl+Z** | Normal mouse | **Esc** |

In the whiteboard, **S** is *Select and move*, and **?** shows all its keys.

## Privacy

HandeeScreen has no accounts and sends nothing over the internet. Your choices, your marks and your notebooks stay on your computer.

## What's in this repository

| Folder | |
|---|---|
| `index.html` | the website |
| `online/` | the whiteboard, in one file. Save it to your computer and it works there too |
| `download/` | the extension, ready to install |
| `source/` | the code of the extension and the Windows program, and [how to build them](source/README.md) |
| `assets/` | logo, pictures and fonts |

The Windows program is in [Releases](https://github.com/jeronimovis/handeescreen/releases), because of its size.

## Licence

[MIT](LICENSE). Made by [Jerónimo Visñovezky](https://jeronimov.org). The fonts have [their own free licence](assets/fonts/LICENSES.txt).
