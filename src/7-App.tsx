import { useMemo, useState, type FormEvent } from "react"
import { Palette } from "./Palette"
import { Shelf, ShelfCard } from "./shelf-parts"
import { hostOf, normalizeUrl, titleOf, useShelf, type Link } from "./store"
import { TagEditor } from "./TagEditor"

export function App() {
  const [links, setLinks] = useShelf()
  const [activeTag, setActiveTag] = useState<string | null>(null)
  const [draft, setDraft] = useState("")
  const [error, setError] = useState("")

  const byId = useMemo(() => new Map(links.map((link) => [link.id, link])), [links])
  const allTags = useMemo(() => Array.from(new Set(links.flatMap((link) => link.tags))).sort(), [links])

  const add = (input: string) => {
    const url = normalizeUrl(input)
    if (!url) {
      setError("That doesn't look like a URL.")
      return false
    }
    if (links.some((link) => link.url === url)) {
      setError("Already on the shelf.")
      return false
    }
    const link: Link = { id: crypto.randomUUID(), url, title: titleOf(url), tags: [], added: Date.now() }
    setLinks((current) => [link, ...current])
    setError("")
    return true
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (add(draft)) setDraft("")
  }

  const update = (id: string, patch: Partial<Link>) =>
    setLinks((current) => current.map((link) => (link.id === id ? { ...link, ...patch } : link)))

  return (
    <main className="app">
      <header className="top">
        <h1>Shelf</h1>
        <Palette links={links} tags={allTags} activeTag={activeTag} onAdd={add} onFilter={setActiveTag} />
      </header>

      <form className="add" onSubmit={submit}>
        <input
          aria-label="Link to save"
          className="url-input"
          placeholder="Paste a link and press Enter"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button className="btn primary" type="submit">
          Save
        </button>
      </form>
      <p className="error" role="status">
        {error}
      </p>

      <nav className="filters" aria-label="Filter by tag">
        <button className="btn" aria-pressed={activeTag === null} onClick={() => setActiveTag(null)}>
          All
        </button>
        {allTags.map((tag) => (
          <button key={tag} className="btn" aria-pressed={activeTag === tag} onClick={() => setActiveTag(activeTag === tag ? null : tag)}>
            #{tag}
          </button>
        ))}
      </nav>

      <Shelf
        className="list"
        value={links.map((link) => link.id)}
        onValueChange={(ids) => setLinks((current) => ids.map((id) => current.find((link) => link.id === id)!))}
      >
        {({ order }) =>
          order.map((id) => {
            const link = byId.get(id)
            if (!link) return null
            const hidden = activeTag !== null && !link.tags.includes(activeTag)
            return (
              <ShelfCard key={id} value={id} className="card" hidden={hidden}>
                <div className="card-main">
                  <a className="title" href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.title}
                  </a>
                  <span className="muted">{hostOf(link.url)}</span>
                </div>
                <TagEditor title={link.title} value={link.tags} allTags={allTags} onChange={(tags) => update(link.id, { tags })} />
                <button
                  className="btn ghost"
                  aria-label={`Remove ${link.title}`}
                  onClick={() => setLinks((current) => current.filter((item) => item.id !== link.id))}
                >
                  Remove
                </button>
              </ShelfCard>
            )
          })
        }
      </Shelf>

      {links.length === 0 && <p className="muted empty">Nothing here yet. Paste a link above.</p>}

      <footer className="help">
        <span><kbd>⌘K</kbd> search or add</span>
        <span>Focus a card, <kbd>Space</kbd> to pick up, arrows to move, <kbd>Space</kbd> to drop</span>
      </footer>
    </main>
  )
}
