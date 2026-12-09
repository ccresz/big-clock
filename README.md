# Big Clock for Stream Deck

A clock that fills the key. Put the time on one key as large as it can be, and the date on one or two more keys, wrapped and sized so nothing is ever cut off.

![Big Clock](marketplace/thumbnail-1920x960.png)

## Actions

**Big Time**
- 12- or 24-hour, optional leading zero
- AM/PM below the time, small after it, or hidden
- Optional blinking colon

**Big Date**
- Full date, weekday over date (Tuesday / Dec 8), date, month and day, weekday, short, numeric or year
- Custom pattern: `dddd` Tuesday · `ddd` Tue · `d` 8 · `dd` 08 · `MMMM` December · `MMM` Dec · `M` 12 · `yyyy` 2026 · `yy` 26; `|` forces a line break, `[text]` is literal
- Up to 1–4 lines, alignment, uppercase

Both: font (Oswald, Barlow Condensed, Bebas Neue), background and text color.

## Install

Download `com.ccresz.big-clock.streamDeckPlugin` from [Releases](../../releases) and double-click it.

Requirements: Windows 10 or 11, Stream Deck 7.1 or later.

## Why it works with Smart App Control

Big Clock is plain JavaScript run by the Node.js runtime that ships with Stream Deck. There is no executable of its own, so Windows Smart App Control has nothing to block and no code signing is needed.

Letters are drawn as vector outlines from the bundled fonts, so the keys look identical on every PC.

## Build

```powershell
.\build.ps1            # package into dist\
.\build.ps1 -Install   # package and install into Stream Deck
```

`tools\gen-glyphs.ps1` regenerates the glyph outlines from `fonts\`, `tools\gen-assets.ps1` the icons, and `tools\preview.js` sample keys.

## Privacy

Big Clock does not use the network and does not collect or send any data.

## License

MIT for the code. Fonts: [Oswald](https://github.com/googlefonts/OswaldFont), [Barlow](https://github.com/jpt/barlow) and [Bebas Neue](https://github.com/dharmatype/Bebas-Neue), under the SIL Open Font License 1.1 (see `src/licenses`).
