# Code bloom

A 3D bouquet made of thousands of letters and numbers. Plain HTML, CSS and JavaScript with Three.js: no build step, nothing to install.

## Use it

- `index.html` shows the gift: only the bouquet and your message.
- `index.html?edit` opens the editor.

## Change the gift

1. Open the site with `?edit` at the end of the address.
2. Build the bouquet, choose the paper and background, and type the name.
3. Press **Copy gift settings** and paste over everything in `js/gift.js`.
4. Write your text in `"message"`. Use `\n` for a new line.
5. Save, commit and push.

In Garden mode, only the big flower is saved. The small flowers around it are always the default ones.

## Files

| File | What it does |
| --- | --- |
| `js/gift.js` | Your bouquet, name, message and colors |
| `js/main.js` | Flowers, bouquet, animation and controls |
| `css/style.css` | Look of the page |
| `js/three.min.js` | Three.js r128 (MIT license) |
