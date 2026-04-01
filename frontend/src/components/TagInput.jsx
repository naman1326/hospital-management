import { useState, useCallback } from 'react'

export default function TagInput({ value, onChange, variant = 'symptom' }) {
  const [draft, setDraft] = useState('')

  const normalize = useCallback(
    (raw) => {
      const t = raw.trim()
      if (!t) return ''
      if (variant === 'phone') return t.replace(/[^\d+\-\s()]/g, '').trim()
      return t
    },
    [variant]
  )

  const commitDraft = useCallback(() => {
    const next = normalize(draft)
    if (!next) return
    if (value.includes(next)) {
      setDraft('')
      return
    }
    onChange([...value, next])
    setDraft('')
  }, [draft, normalize, onChange, value])

  const remove = (idx) => {
    onChange(value.filter((_, i) => i !== idx))
  }

  const placeholder =
    variant === 'phone' ? 'Type phone and press Enter…' : 'Type symptom and press Enter…'

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      commitDraft()
    }
    if (e.key === 'Backspace' && draft === '' && value.length > 0) {
      remove(value.length - 1)
    }
  }

  return (
    <div className="tag-input">
      {(value.length > 0 || draft) && (
        <div className="tag-list tag-input-chips" style={{ marginBottom: 8 }}>
          {value.map((tag, i) => (
            <span key={`${tag}-${i}`} className="tag tag-input-pill">
              {tag}
              <button
                type="button"
                className="tag-input-remove"
                aria-label={`Remove ${tag}`}
                onClick={() => remove(i)}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <input
        className="form-input"
        type={variant === 'phone' ? 'tel' : 'text'}
        inputMode={variant === 'phone' ? 'tel' : 'text'}
        placeholder={placeholder}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={commitDraft}
      />
      <p className="tag-input-hint" style={{ marginTop: 6 }}>
        {variant === 'phone'
          ? 'Press Enter to add each number. Backspace on empty removes the last tag.'
          : 'Press Enter after each symptom. Backspace on empty removes the last tag.'}
      </p>
    </div>
  )
}
