import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxCreate,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@ui-sdk/react/combobox"

type Props = {
  title: string
  value: string[]
  allTags: string[]
  onChange: (tags: string[]) => void
}

export function TagEditor({ title, value, allTags, onChange }: Props) {
  const options = Array.from(new Set([...allTags, ...value])).sort()
  return (
    <Combobox multiple value={value} onValueChange={onChange}>
      <ComboboxChips className="chips">
        <ComboboxValue>
          {(state) =>
            (state.value as string[]).map((tag) => (
              <ComboboxChip key={tag} value={tag} className="chip">
                #{tag}
                <ComboboxChipRemove aria-label={`Remove tag ${tag} from ${title}`} className="chip-x">
                  ×
                </ComboboxChipRemove>
              </ComboboxChip>
            ))
          }
        </ComboboxValue>
        <ComboboxInput aria-label={`Tags for ${title}`} placeholder="Add tag" className="tag-input" />
      </ComboboxChips>
      <ComboboxContent className="popup">
        <ComboboxEmpty className="popup-empty">No matching tags.</ComboboxEmpty>
        <ComboboxList>
          {options.map((tag) => (
            <ComboboxItem key={tag} value={tag} className="popup-item">
              #{tag}
            </ComboboxItem>
          ))}
          <ComboboxCreate
            minLength={1}
            className="popup-item"
            onCreate={(query) => {
              const tag = query.trim().toLowerCase().replace(/^#/, "").replace(/\s+/g, "-")
              if (tag) onChange([...value, tag])
            }}
          >
            {(state) => <>Create #{String(state.query).trim().toLowerCase().replace(/^#/, "").replace(/\s+/g, "-")}</>}
          </ComboboxCreate>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
