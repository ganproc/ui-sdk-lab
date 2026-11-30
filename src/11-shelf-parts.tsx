import { createParts } from "@ui-sdk/react/primitive"
import { shelf } from "./shelf"

export const { Root: Shelf, Card: ShelfCard } = createParts(shelf, {
  root: "ul",
  card: "li",
})
