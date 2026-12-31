# Code bloom

A 3D bouquet made of thousands of letters and numbers. Plain HTML, CSS and JavaScript with Three.js: no build step, nothing to install.

## Use it

- `index.html` shows the gift: only the bouquet and your message.
- `index.html?edit` opens the editor.

## Share a flower by link

1. Open the site with `?edit` at the end of the address.
2. Build the bouquet (or a flower in Garden mode), choose colors, type the name and the message on the card.
3. Press **Share link**. The link is copied (on a phone, the share menu opens).

The whole gift is stored in the link after `#g=`, so nothing is saved on a server. Whoever opens it sees only the flowers and the message, with a **Make your own** button. Links work only when the site is online, for example on GitHub Pages, not from a file on your computer.

## Change the default gift

1. Open the site with `?edit` at the end of the address.
2. Build the bouquet, choose the paper and background, and type the name and the message.
3. Press **Copy gift settings** and paste over everything in `js/gift.js`.
4. Save, commit and push.

In Garden mode, only the big flower is saved. The small flowers around it are always the default ones.

## Files

| File | What it does |
| --- | --- |
| `js/gift.js` | Your bouquet, name, message and colors |
| `js/main.js` | Flowers, bouquet, animation and controls |
| `css/style.css` | Look of the page |
| `js/three.min.js` | Three.js r128 (MIT license) |
