# ui-sdk-lab

Shelf: a small link shelf built on [UI SDK](https://ui-sdk.dev) (`@ui-sdk/core` and `@ui-sdk/react`, 0.1.0-beta.20) as an experiment in composing behaviors into a real app.

## What it does

- Save a link (paste and press Enter, or paste a URL into the palette).
- Tag links with a multi-select combobox. Type to filter, create a tag inline, Backspace removes the last chip.
- Reorder cards by dragging, or with the keyboard: focus a card, Space to pick up, arrows to move, Space to drop, Escape to cancel.
- `Cmd/Ctrl+K` opens a palette: open a link, filter by tag, or add a pasted URL.
- Everything is reachable by keyboard. State persists in `localStorage`.

## Where the behavior comes from

| Piece | Source |
| --- | --- |
| Card list | Custom primitive in `src/shelf.ts`: `definePrimitive` + `createReorder` + `createRovingFocus` + `createChange` from `@ui-sdk/core`, rendered with `createParts` |
| Tag editor | `Combobox` (multiple, chips, create) from `@ui-sdk/react/combobox` |
| Palette | `Dialog` with a `mod+k` shortcut and `Command` from `@ui-sdk/react` |

All styling is plain CSS in `src/styles.css`, keyed off the attributes the parts expose (`data-grabbed`, `data-dragging`, `data-highlighted`, `--drag-x`, `--drag-y`).

## Run

```bash
npm install
npm run dev
npm run build
```

## Notes

- The whole card is the drag target. Presses on links, buttons and the tag input are excluded in the card's `pointerdown`, and keyboard pickup only fires when the card itself has focus, so Space inside the tag input still types.
- The card is the roving-focus item: one Tab stop for the list, arrows move between cards, Tab goes into a card's controls.
