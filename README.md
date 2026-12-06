# Palette Lab

A tiny color palette generator. Pick harmonious schemes, lock the colors you love, and copy hex codes or ready-to-paste CSS variables.

## Features

- Four schemes: analogous, complement, triad and monochrome
- Five swatches per palette with lock/unlock
- Click any swatch to copy its hex code
- "Copy CSS" exports a `:root { --color-1: … }` block
- Last palette is remembered in `localStorage`
- Press `Space` to roll a fresh palette

## Run it

No dependencies and no build step. Open `index.html` in a browser, or:

```bash
python -m http.server 8000
```

## Test it

```bash
node test.js
```

## Stack

Plain HTML, CSS and JavaScript. All color math runs locally.

## License

MIT
