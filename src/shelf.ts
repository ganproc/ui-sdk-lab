import {
  createChange,
  createReorder,
  createRovingFocus,
  definePrimitive,
  type ChangeDetails,
  type ReorderDraft,
} from "@ui-sdk/core"

export type ShelfOptions = {
  /** Link ids, in shelf order. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (
    value: string[],
    details: ChangeDetails<"drag" | "move-key" | "imperative">
  ) => void
}

// The reorder behavior grabs a card by its own element, so the whole card is the drag
// target. Controls inside a card (links, buttons, the tag combobox) keep their own presses.
const interactive = "a, button, input, textarea, [role='combobox'], [data-no-drag]"

export const shelf = definePrimitive({
  name: "shelf",
  options: { value: "list", defaultValue: "list", onValueChange: "callback" },
  controlled: ["value"],
  state: (options: ShelfOptions) => ({
    value: options.value ?? options.defaultValue ?? ([] as string[]),
    moving: null as ReorderDraft | null,
    focused: null as string | null,
  }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange(context)
    const roving = createRovingFocus(context, {
      slot: "card",
      key: "focused",
      loop: () => true,
    })
    const reorder = createReorder(context, {
      slot: "card",
      key: "value",
      draft: "moving",
      set: (value, details) => change("value", value, details),
    })
    return { roving, reorder }
  },
  slots: (slot) => ({
    root: slot<{}, { order: string[]; moving: string | null }>({
      state: (state) => ({
        order: state.moving?.order ?? state.value,
        moving: state.moving?.key ?? null,
      }),
      attrs: () => ({
        role: "list",
        "aria-roledescription": "sortable list",
        "aria-label": "Links",
      }),
    }),
    card: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, part) => ({
        role: "listitem",
        tabindex: part.api.roving.tabIndex(state, part),
        "aria-roledescription": "sortable card",
        "data-grabbed": state.moving?.keys.includes(part.key) ? "" : undefined,
        "data-dragging": state.moving?.pointer && state.moving.keys.includes(part.key) ? "" : undefined,
      }),
      on: {
        keydown: (event, { el, api, key }) => {
          // Space and Enter belong to the controls inside a card unless the card itself is focused.
          if (!el || event.target !== el) return
          if (api.reorder.keydown(event, key)) return
          api.roving.keydown(event, el)
        },
        pointerdown: (event, { api, key }) => {
          if ((event.target as HTMLElement).closest(interactive)) return
          api.reorder.pointerdown(event, key)
        },
      },
      bind: (el, part) => {
        const cleanups = [part.api.roving.bind(el, part), part.api.reorder.bind(el, part)]
        return () => cleanups.forEach((cleanup) => cleanup())
      },
    }),
  }),
})
