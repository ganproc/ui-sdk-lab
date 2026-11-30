import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from "@ui-sdk/react/command"
import { Dialog, DialogBackdrop, DialogContent, DialogShortcut, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog"
import { useState } from "react"
import { hostOf, normalizeUrl, type Link } from "./store"

type Props = {
  links: Link[]
  tags: string[]
  activeTag: string | null
  onAdd: (url: string) => void
  onFilter: (tag: string | null) => void
}

export function Palette({ links, tags, activeTag, onAdd, onFilter }: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const addable = normalizeUrl(query)

  const run = (value: string) => {
    const [kind, ...rest] = value.split(":")
    const arg = rest.join(":")
    if (kind === "open") window.open(arg, "_blank", "noopener")
    if (kind === "add") onAdd(arg)
    if (kind === "tag") onFilter(arg)
    if (kind === "clear") onFilter(null)
    setOpen(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setQuery("")
      }}
    >
      <DialogTrigger shortcut="mod+k" className="btn palette-trigger">
        Search or add
        <DialogShortcut className="kbd" />
      </DialogTrigger>
      <DialogBackdrop className="backdrop" />
      <DialogContent className="palette">
        <DialogTitle className="sr-only">Search links, filter by tag, or add a link</DialogTitle>
        <Command query={query} onQueryChange={setQuery} onAction={run} autoHighlight>
          <CommandInput aria-label="Search or paste a URL" placeholder="Search, filter by tag, or paste a URL" className="palette-input" />
          <CommandEmpty className="popup-empty">Nothing matches.</CommandEmpty>
          <CommandList className="palette-list">
            {addable && (
              <CommandGroup>
                <CommandGroupLabel className="group-label">Add</CommandGroupLabel>
                <CommandItem value={`add:${addable}`} className="popup-item">
                  Add {query.trim()}
                </CommandItem>
              </CommandGroup>
            )}
            <CommandGroup>
              <CommandGroupLabel className="group-label">Links</CommandGroupLabel>
              {links.map((link) => (
                <CommandItem key={link.id} value={`open:${link.url}`} className="popup-item">
                  {link.title} <span className="muted">{hostOf(link.url)}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup>
              <CommandGroupLabel className="group-label">Filter</CommandGroupLabel>
              {tags.map((tag) => (
                <CommandItem key={tag} value={`tag:${tag}`} className="popup-item">
                  Show #{tag}
                </CommandItem>
              ))}
              {activeTag && (
                <CommandItem value="clear:" className="popup-item">
                  Clear filter
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
