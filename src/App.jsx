import React, { useState, useRef, useEffect, useCallback } from 'react'

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

const BLUE = '#00467F'
const GRAY_SEC = '#DCE6F1'
const GRAY_LIGHT = '#F2F2F2'

const SECTION_TYPES = {
  ACADEMIC: 'academic',
  BUCKET: 'bucket',         // bucket + points, no year
  BUCKET_YEAR: 'bucketYear', // bucket + points + year per point
  FT_EXP: 'ftExp',          // has company sub-header + buckets, no year
  INTERN_EXP: 'internExp',  // has company sub-header + buckets, no year
}

const makePoint  = (text = '', year = '') => ({ text, year })
const makeBucket = (name = '', withYear = false) => ({
  name,
  points: [makePoint()],
  ...(withYear ? {} : {}),
})

// Sections that carry a year column on each point
const YEAR_SECTIONS = new Set(['distinctions', 'por', 'extra'])

const makeSection = (id, label, type) => ({ id, label, type, buckets: [], company: null })

const INITIAL_SECTIONS = [
  { id: 'distinctions', label: 'Academic Distinctions & Co-Curricular Achievements', type: SECTION_TYPES.BUCKET_YEAR, buckets: [], company: null },
  { id: 'ftExp',        label: 'Industry Experience (Full Time)', type: SECTION_TYPES.FT_EXP, buckets: [], company: { name: 'blah', role: 'blah', range: 'blah', totalMonths: 'blah' } },
  { id: 'internExp',    label: 'Industry Experience (Intern)',    type: SECTION_TYPES.INTERN_EXP, buckets: [], company: { name: 'blah', role: 'blah', range: 'blah' } },
  { id: 'por',          label: 'Position Of Responsibility',      type: SECTION_TYPES.BUCKET_YEAR, buckets: [], company: null },
  { id: 'extra',        label: 'Extra-Curricular Achievements',   type: SECTION_TYPES.BUCKET_YEAR, buckets: [], company: null },
]

const INITIAL_STATE = {
  header: { name: '', roll: '', instLine1: '', instLine2: '' },
  tags: ['AWSM 1', 'AWSM 2', 'AWSM 3'],
  academic: [
    { degree: 'blah', institute: 'blah', score: 'blah', year: 'blah' },
    { degree: 'blah', institute: 'blah', score: 'blah', year: 'blah' },
    { degree: 'blah', institute: 'blah', score: 'blah', year: 'blah' },
  ],
  sections: INITIAL_SECTIONS,
  footer: { email: '', inst: '' },
}

// ─── IMMUTABLE HELPERS ────────────────────────────────────────────────────────

function setIn(obj, path, value) {
  if (path.length === 0) return value
  const [head, ...tail] = path
  if (Array.isArray(obj)) {
    const copy = [...obj]
    copy[head] = setIn(copy[head], tail, value)
    return copy
  }
  return { ...obj, [head]: setIn(obj[head], tail, value) }
}

function removeAt(arr, idx) { return arr.filter((_, i) => i !== idx) }
function insertAt(arr, idx, item) { const a = [...arr]; a.splice(idx + 1, 0, item); return a }

// ─── INLINE EDITABLE CELL ────────────────────────────────────────────────────

function Editable({ value, onChange, style = {}, className = '', multiline = false, ...rest }) {
  const ref = useRef(null)
  const saved = useRef(value)

  // Sync DOM when value changes from outside (e.g. add/remove row)
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value
      saved.current = value
    }
  }, [value])

  function handleBlur() {
    const html = ref.current?.innerHTML ?? ''
    if (html !== saved.current) { saved.current = html; onChange(html) }
  }

  function handleKeyDown(e) {
    if (!multiline && e.key === 'Enter') { e.preventDefault(); ref.current?.blur() }
  }

  return (
    <span
      ref={ref}
      contentEditable
      tabIndex={0}
      suppressContentEditableWarning
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={`editable ${className}`}
      style={{ display: 'inline-block', minWidth: 4, outline: 'none', ...style }}
      dangerouslySetInnerHTML={{ __html: value }}
      {...rest}
    />
  )
}

// ─── BOLD TOOLBAR ─────────────────────────────────────────────────────────────

function BoldToolbar() {
  const ref = useRef(null)

  useEffect(() => {
    function onSel() {
      const sel = window.getSelection()
      if (!sel || sel.isCollapsed || !sel.anchorNode) { hide(); return }
      const node = sel.anchorNode.parentElement?.closest?.('.editable')
      if (!node) { hide(); return }
      const rect = sel.getRangeAt(0).getBoundingClientRect()
      if (ref.current) {
        ref.current.style.display = 'block'
        ref.current.style.top  = `${rect.top + window.scrollY - 38}px`
        ref.current.style.left = `${rect.left + window.scrollX}px`
      }
    }
    function hide() { if (ref.current) ref.current.style.display = 'none' }
    document.addEventListener('selectionchange', onSel)
    return () => document.removeEventListener('selectionchange', onSel)
  }, [])

  function bold() { document.execCommand('bold'); if (ref.current) ref.current.style.display = 'none' }

  return (
    <div ref={ref} style={{
      position: 'absolute', display: 'none', zIndex: 1000,
      background: '#fff', border: '1px solid #ccc', borderRadius: 4, padding: '2px 6px',
    }}>
      <button onClick={bold} style={{ fontWeight: 'bold', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13 }}>B</button>
    </div>
  )
}

// ─── ROW CONTROLS (add / remove) ──────────────────────────────────────────────

function RowControls({ onAdd, onRemove, canRemove, onMoveUp, onMoveDown }) {
  return (
    <td className="no-print" style={{ width: 1, whiteSpace: 'nowrap', verticalAlign: 'middle', paddingLeft: 4 }}>
      <button className="ctrl-btn" onClick={onAdd} title="Add row below">+</button>
      {canRemove && onRemove && <button className="ctrl-btn" onClick={onRemove} title="Remove row">×</button>}
      {onMoveUp && <button className="ctrl-btn subtle" onClick={onMoveUp} title="Move up">↑</button>}
      {onMoveDown && <button className="ctrl-btn subtle" onClick={onMoveDown} title="Move down">↓</button>}
    </td>
  )
}

// ─── SECTION HEADER ───────────────────────────────────────────────────────────

function SectionHeader({ children }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 6 }}>
      <tbody>
        <tr>
          <td style={{ background: BLUE, color: '#fff', fontWeight: 'bold', fontSize: 9.5, padding: '3px 6px', textTransform: 'uppercase' }}>
            {children}
          </td>
        </tr>
      </tbody>
    </table>
  )
}

// ─── BUCKET TABLE ─────────────────────────────────────────────────────────────
// Generic renderer for any section that has buckets (with or without year col)

function BucketTable({ sectionIdx, section, dispatch, withYear }) {
  const { buckets, id } = section

  function updateBucketName(bi, val) {
    dispatch({ type: 'UPDATE_BUCKET_NAME', sectionIdx, bucketIdx: bi, value: val })
  }
  function updatePoint(bi, pi, val) {
    dispatch({ type: 'UPDATE_POINT', sectionIdx, bucketIdx: bi, pointIdx: pi, field: 'text', value: val })
  }
  function updateYear(bi, pi, val) {
    dispatch({ type: 'UPDATE_POINT', sectionIdx, bucketIdx: bi, pointIdx: pi, field: 'year', value: val })
  }
  function addPoint(bi, pi)    { dispatch({ type: 'ADD_POINT',    sectionIdx, bucketIdx: bi, afterIdx: pi }) }
  function removePoint(bi, pi) { dispatch({ type: 'REMOVE_POINT', sectionIdx, bucketIdx: bi, pointIdx: pi }) }
  function removeBucket(bi)    { dispatch({ type: 'REMOVE_BUCKET', sectionIdx, bucketIdx: bi }) }
  function addBucket()         { dispatch({ type: 'ADD_BUCKET', sectionIdx, withYear }) }

  return (
    <div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 9 }}>
        <tbody>
          {buckets.map((bucket, bi) => {
            const rowBg = bi % 2 === 0 ? '#fff' : GRAY_SEC
            return (
              <React.Fragment key={bi}>
                {bucket.points.map((point, pi) => (
                  <tr key={pi} style={{ background: rowBg }}>
                        {pi === 0 && (
                      <td
                        rowSpan={bucket.points.length}
                        style={{
                          width: 90, fontWeight: 'bold', textAlign: 'center', verticalAlign: 'middle',
                          border: '1px solid #aaa', padding: '3px 5px', background: rowBg,
                        }}
                      >
                        <Editable value={bucket.name} onChange={v => updateBucketName(bi, v)} data-sectionidx={sectionIdx} data-bucketidx={bi} data-pointidx={0} />
                        <div className="no-print" style={{ marginTop: 4 }}>
                          {bi > 0 && (
                            <button
                              className="ctrl-btn subtle"
                              title="Move bucket up"
                              aria-label={`Move bucket ${bi + 1} up`}
                              onClick={() => dispatch({ type: 'MOVE_BUCKET', sectionIdx, bucketIdx: bi, direction: 'up' })}
                              style={{ fontSize: 12, lineHeight: 1, marginRight: 4 }}
                            >
                              ↑
                            </button>
                          )}
                          {bi < buckets.length - 1 && (
                            <button
                              className="ctrl-btn subtle"
                              title="Move bucket down"
                              aria-label={`Move bucket ${bi + 1} down`}
                              onClick={() => dispatch({ type: 'MOVE_BUCKET', sectionIdx, bucketIdx: bi, direction: 'down' })}
                              style={{ fontSize: 12, lineHeight: 1, marginRight: 4 }}
                            >
                              ↓
                            </button>
                          )}
                          <button
                            className="ctrl-btn subtle"
                            title="Remove bucket"
                            aria-label={`Remove bucket ${bi + 1}`}
                            onClick={() => { if (window.confirm('Remove this bucket? This will delete all its points.')) removeBucket(bi) }}
                            style={{ fontSize: 12, lineHeight: 1 }}
                          >
                            ×
                          </button>
                        </div>
                      </td>
                    )}
                    <td style={{ border: '1px solid #aaa', padding: '2px 5px', verticalAlign: 'middle' }}>
                      <span style={{ marginRight: 4 }}>•</span>
                      <Editable value={point.text} onChange={v => updatePoint(bi, pi, v)} style={{ width: 'calc(100% - 12px)' }} multiline data-sectionidx={sectionIdx} data-bucketidx={bi} data-pointidx={pi} />
                    </td>
                    {withYear && (
                      <td style={{ width: 50, border: '1px solid #aaa', padding: '2px 4px', textAlign: 'center', verticalAlign: 'middle' }}>
                        <Editable value={point.year} onChange={v => updateYear(bi, pi, v)} style={{ width: '100%', textAlign: 'center' }} data-sectionidx={sectionIdx} data-bucketidx={bi} data-pointidx={pi} data-year="true" />
                      </td>
                    )}
                    <RowControls
                      onAdd={() => addPoint(bi, pi)}
                      onRemove={() => removePoint(bi, pi)}
                      canRemove={bucket.points.length > 1}
                      onMoveUp={() => dispatch({ type: 'MOVE_POINT', sectionIdx, bucketIdx: bi, pointIdx: pi, direction: 'up' })}
                      onMoveDown={() => dispatch({ type: 'MOVE_POINT', sectionIdx, bucketIdx: bi, pointIdx: pi, direction: 'down' })}
                    />

                  </tr>
                ))}
              </React.Fragment>
            )
          })}
        </tbody>
      </table>
      <div className="no-print" style={{ marginTop: 4 }}>
        <button className="ctrl-btn add-bucket" onClick={addBucket}>+ Add Bucket</button>
      </div>
    </div>
  )
}

// ─── COMPANY SUB-HEADER ───────────────────────────────────────────────────────

function CompanyHeader({ company, sectionIdx, dispatch }) {
  function update(key, val) {
    dispatch({ type: 'UPDATE_COMPANY', sectionIdx, key, value: val })
  }
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 9 }}>
      <tbody>
        <tr style={{ background: GRAY_SEC }}>
          <td style={{ border: '1px solid #aaa', padding: '3px 6px', fontWeight: 'bold', width: '34%' }}>
            <Editable value={company.name} onChange={v => update('name', v)} />
          </td>
          <td style={{ border: '1px solid #aaa', padding: '3px 6px', fontWeight: 'bold', textAlign: 'center', width: '33%' }}>
            <Editable value={company.role} onChange={v => update('role', v)} />
          </td>
          <td style={{ border: '1px solid #aaa', padding: '3px 6px', fontWeight: 'bold', textAlign: 'right', width: '33%' }}>
            <Editable value={company.range} onChange={v => update('range', v)} />
          </td>
        </tr>
      </tbody>
    </table>
  )
}

// ─── REDUCER ──────────────────────────────────────────────────────────────────

function reducer(state, action) {
  switch (action.type) {

    case 'UPDATE_HEADER':
      return setIn(state, ['header', action.field], action.value)

    case 'UPDATE_TAG':
      return setIn(state, ['tags', action.idx], action.value)

    case 'ADD_TAG':
      return setIn(state, ['tags'], [...state.tags, 'AWSM Tag'])

    case 'REMOVE_TAG':
      return state.tags.length <= 1 ? state : setIn(state, ['tags'], removeAt(state.tags, action.idx))

    case 'UPDATE_ACADEMIC':
      return setIn(state, ['academic', action.rowIdx, action.col], action.value)

    case 'ADD_ACADEMIC_ROW':
      return setIn(state, ['academic'], insertAt(state.academic, action.afterIdx, { degree: 'blah', institute: 'blah', score: 'blah', year: 'blah' }))

    case 'REMOVE_ACADEMIC_ROW':
      return state.academic.length <= 1 ? state : setIn(state, ['academic'], removeAt(state.academic, action.rowIdx))

    case 'UPDATE_FOOTER':
      return setIn(state, ['footer', action.field], action.value)

    case 'UPDATE_SECTION_LABEL':
      return setIn(state, ['sections', action.sectionIdx, 'label'], action.value)

    case 'UPDATE_COMPANY':
      return setIn(state, ['sections', action.sectionIdx, 'company', action.key], action.value)

    case 'ADD_BUCKET': {
      const { sectionIdx, withYear } = action
      const bucket = { name: 'New Bucket', points: [makePoint('AWSM Resume Point')] }
      const buckets = [...state.sections[sectionIdx].buckets, bucket]
      return setIn(state, ['sections', sectionIdx, 'buckets'], buckets)
    }

    case 'REMOVE_BUCKET': {
      const { sectionIdx, bucketIdx } = action
      const buckets = state.sections[sectionIdx].buckets
      if (buckets.length <= 1) return state
      return setIn(state, ['sections', sectionIdx, 'buckets'], removeAt(buckets, bucketIdx))
    }

    case 'MOVE_BUCKET': {
      const { sectionIdx, bucketIdx, direction } = action
      const buckets = state.sections[sectionIdx].buckets
      if (!buckets || buckets.length <= 1) return state
      if (direction === 'up') {
        if (bucketIdx <= 0) return state
        const a = [...buckets]
        const tmp = a[bucketIdx - 1]
        a[bucketIdx - 1] = a[bucketIdx]
        a[bucketIdx] = tmp
        return setIn(state, ['sections', sectionIdx, 'buckets'], a)
      }
      if (direction === 'down') {
        if (bucketIdx >= buckets.length - 1) return state
        const a = [...buckets]
        const tmp = a[bucketIdx + 1]
        a[bucketIdx + 1] = a[bucketIdx]
        a[bucketIdx] = tmp
        return setIn(state, ['sections', sectionIdx, 'buckets'], a)
      }
      return state
    }

    case 'UPDATE_BUCKET_NAME':
      return setIn(state, ['sections', action.sectionIdx, 'buckets', action.bucketIdx, 'name'], action.value)

    case 'ADD_POINT': {
      const { sectionIdx, bucketIdx, afterIdx } = action
      const points = state.sections[sectionIdx].buckets[bucketIdx].points
      if (points.length >= 6) return state
      return setIn(state, ['sections', sectionIdx, 'buckets', bucketIdx, 'points'], insertAt(points, afterIdx, makePoint('AWSM Resume Point')))
    }

    case 'REMOVE_POINT': {
      const { sectionIdx, bucketIdx, pointIdx } = action
      const points = state.sections[sectionIdx].buckets[bucketIdx].points
      if (points.length <= 1) return state
      return setIn(state, ['sections', sectionIdx, 'buckets', bucketIdx, 'points'], removeAt(points, pointIdx))
    }

    case 'MOVE_POINT': {
      const { sectionIdx, bucketIdx, pointIdx, direction } = action
      const points = state.sections[sectionIdx].buckets[bucketIdx].points
      if (!points || points.length <= 1) return state
      if (direction === 'up') {
        if (pointIdx <= 0) return state
        const a = [...points]
        const tmp = a[pointIdx - 1]
        a[pointIdx - 1] = a[pointIdx]
        a[pointIdx] = tmp
        return setIn(state, ['sections', sectionIdx, 'buckets', bucketIdx, 'points'], a)
      }
      if (direction === 'down') {
        if (pointIdx >= points.length - 1) return state
        const a = [...points]
        const tmp = a[pointIdx + 1]
        a[pointIdx + 1] = a[pointIdx]
        a[pointIdx] = tmp
        return setIn(state, ['sections', sectionIdx, 'buckets', bucketIdx, 'points'], a)
      }
      return state
    }

    case 'UPDATE_POINT':
      return setIn(state, ['sections', action.sectionIdx, 'buckets', action.bucketIdx, 'points', action.pointIdx, action.field], action.value)

    case 'ADD_SECTION': {
      const { label, withYear } = action
      const newSection = {
        id: `custom-${Date.now()}`,
        label: label || 'New Section',
        type: withYear ? SECTION_TYPES.BUCKET_YEAR : SECTION_TYPES.BUCKET,
        buckets: [ { name: 'New Bucket', points: [ makePoint('AWSM Resume Point') ] } ],
        company: null,
      }
      return setIn(state, ['sections'], [...state.sections, newSection])
    }

    case 'REMOVE_SECTION': {
      const { sectionIdx } = action
      if (state.sections.length <= 1) return state
      return setIn(state, ['sections'], removeAt(state.sections, sectionIdx))
    }

    case 'MOVE_SECTION': {
      const { sectionIdx, direction } = action
      const secs = state.sections
      if (!secs || secs.length <= 1) return state
      if (direction === 'up') {
        if (sectionIdx <= 0) return state
        const a = [...secs]
        const tmp = a[sectionIdx - 1]
        a[sectionIdx - 1] = a[sectionIdx]
        a[sectionIdx] = tmp
        return setIn(state, ['sections'], a)
      }
      if (direction === 'down') {
        if (sectionIdx >= secs.length - 1) return state
        const a = [...secs]
        const tmp = a[sectionIdx + 1]
        a[sectionIdx + 1] = a[sectionIdx]
        a[sectionIdx] = tmp
        return setIn(state, ['sections'], a)
      }
      return state
    }

    default:
      return state
  }
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [state, dispatch] = React.useReducer(reducer, INITIAL_STATE)
  const [lastSaved, setLastSaved] = useState(null)
  const [focusTarget, setFocusTarget] = useState(null)
  const [hideControls, setHideControls] = useState(false)

  const wrappedDispatch = useCallback((action) => {
    // compute potential focus targets for certain actions
    if (action.type === 'ADD_BUCKET') {
      const newIdx = state.sections[action.sectionIdx]?.buckets?.length ?? 0
      dispatch(action)
      // focus first point of newly added bucket after render
      setLastSaved(new Date())
      setTimeout(() => setFocusTarget({ sectionIdx: action.sectionIdx, bucketIdx: newIdx, pointIdx: 0 }), 20)
      return
    }
    if (action.type === 'ADD_POINT') {
      const points = state.sections[action.sectionIdx]?.buckets?.[action.bucketIdx]?.points ?? []
      const newPointIdx = points.length
      dispatch(action)
      setLastSaved(new Date())
      setTimeout(() => setFocusTarget({ sectionIdx: action.sectionIdx, bucketIdx: action.bucketIdx, pointIdx: newPointIdx }), 20)
      return
    }
    dispatch(action)
    setLastSaved(new Date())
  }, [state])

  // when focusTarget changes, attempt to focus the corresponding editable span
  useEffect(() => {
    if (!focusTarget) return
    const sel = focusTarget
    const selEl = document.querySelector(`[data-sectionidx="${sel.sectionIdx}"][data-bucketidx="${sel.bucketIdx}"][data-pointidx="${sel.pointIdx}"]`)
    if (selEl) {
      selEl.focus()
      // place caret at end
      const range = document.createRange(); const s = window.getSelection(); range.selectNodeContents(selEl); range.collapse(false); s.removeAllRanges(); s.addRange(range)
    }
    // clear
    setTimeout(() => setFocusTarget(null), 50)
  }, [focusTarget])

  const { header, tags, academic, sections, footer } = state

  return (
    <div className={hideControls ? 'controls-hidden' : ''} style={{ fontFamily: 'Arial, sans-serif', position: 'relative' }}>
      <style>{`
        .editable:hover  { outline: 2px solid #90CAF9; border-radius: 2px; }
        .editable:focus  { outline: 2px solid #1565C0; background: #FFFDE7; border-radius: 2px; }
        .ctrl-btn        { font-size: 10px; padding: 1px 5px; cursor: pointer; border: 1px solid #bbb; background: #f5f5f5; border-radius: 3px; margin: 1px; }
        .ctrl-btn:hover  { background: #e0e0e0; }
        .ctrl-btn.danger { color: #c62828; border-color: #c62828; }
        .ctrl-btn.subtle { background: transparent; border: none; color: #555; padding: 0 6px; font-size: 11px; }
        .ctrl-btn.subtle:hover { color: #111; background: rgba(0,0,0,0.03); }
        .ctrl-btn.add-bucket { font-size: 10px; padding: 2px 8px; }
        .controls-hidden .ctrl-btn { display: none !important; }
        @media print {
          .no-print { display: none !important; }
          .export-btn, .last-saved { display: none !important; }
          body { margin: 0; }
          .page-wrap { padding: 0 !important; }
          .card { box-shadow: none !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      {/* Toolbar */}
      <div className="no-print" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', background: '#f5f5f5', borderBottom: '1px solid #ddd', position: 'sticky', top: 0, zIndex: 100 }}>
        <button onClick={() => window.print()} style={{ padding: '4px 16px', background: BLUE, color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 'bold' }}>
          Export PDF
        </button>
        <button onClick={() => {
          const label = window.prompt('New section label', 'New Section')
          if (!label) return
          const withYear = window.confirm('Include Year column for points? OK = Yes, Cancel = No')
          wrappedDispatch({ type: 'ADD_SECTION', label, withYear })
        }} style={{ padding: '4px 10px', borderRadius: 4, cursor: 'pointer' }}>
          + Add Section
        </button>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
          <input type="checkbox" checked={hideControls} onChange={e => setHideControls(e.target.checked)} />
          <span style={{ fontSize: 12 }}>Hide Controls</span>
        </label>
        {lastSaved && (
          <span style={{ fontSize: 11, color: '#777' }}>Last saved: {lastSaved.toLocaleTimeString()}</span>
        )}
      </div>

      <BoldToolbar />

      {/* A4 Card */}
      <div className="page-wrap" style={{ padding: '12px 16px', maxWidth: 794, margin: '0 auto' }}>
        <div className="card" style={{ fontSize: 9.5 }}>

          {/* ── HEADER ── */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 2 }}>
            <tbody>
              <tr>
                <td style={{ width: 120 }} />
                <td style={{ textAlign: 'center', color: '#555', fontSize: 9 }}>
                  <Editable value={header.instLine1} onChange={v => wrappedDispatch({ type: 'UPDATE_HEADER', field: 'instLine1', value: v })} />
                  <br />
                  <Editable value={header.instLine2} onChange={v => wrappedDispatch({ type: 'UPDATE_HEADER', field: 'instLine2', value: v })} />
                </td>
                <td style={{ width: 220, textAlign: 'right' }}>
                  <div style={{ fontWeight: 'bold', fontSize: 13 }}>
                    <Editable value={header.name} onChange={v => wrappedDispatch({ type: 'UPDATE_HEADER', field: 'name', value: v })} />
                  </div>
                  <div style={{ fontSize: 9.5 }}>
                    <Editable value={header.roll} onChange={v => wrappedDispatch({ type: 'UPDATE_HEADER', field: 'roll', value: v })} />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div style={{ borderTop: '2px solid #000', marginBottom: 3 }} />

          {/* ── TAG BAR ── */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 4 }}>
            <tbody>
              <tr>
                {tags.map((tag, i) => (
                  <td key={i} style={{ background: BLUE, color: '#fff', fontWeight: 'bold', textAlign: 'center', padding: '3px 6px', border: '1px solid #fff', fontSize: 9 }}>
                    <Editable value={tag} onChange={v => wrappedDispatch({ type: 'UPDATE_TAG', idx: i, value: v })} style={{ color: '#fff' }} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>

          {/* ── ACADEMIC PROFILE ── */}
          <SectionHeader>Academic Profile</SectionHeader>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 9, marginTop: 1 }}>
            <thead>
              <tr style={{ background: GRAY_SEC }}>
                {['Degree/Exam', 'Board/Institute', '%/CGPA', 'Year'].map(h => (
                  <th key={h} style={{ border: '1px solid #aaa', padding: '3px 6px', textAlign: 'center' }}>{h}</th>
                ))}
                <th className="no-print" style={{ width: 1 }} />
              </tr>
            </thead>
            <tbody>
              {academic.map((row, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : GRAY_LIGHT }}>
                  {['degree', 'institute', 'score', 'year'].map(col => (
                    <td key={col} style={{ border: '1px solid #aaa', padding: '2px 6px', textAlign: 'center' }}>
                      <Editable value={row[col]} onChange={v => wrappedDispatch({ type: 'UPDATE_ACADEMIC', rowIdx: i, col, value: v })} />
                    </td>
                  ))}
                  <RowControls
                    onAdd={() => wrappedDispatch({ type: 'ADD_ACADEMIC_ROW', afterIdx: i })}
                    onRemove={() => wrappedDispatch({ type: 'REMOVE_ACADEMIC_ROW', rowIdx: i })}
                    canRemove={academic.length > 1}
                  />
                </tr>
              ))}
            </tbody>
          </table>

          {/* ── DYNAMIC SECTIONS ── */}
          {sections.map((section, si) => {
            const withYear = section.type === SECTION_TYPES.BUCKET_YEAR
            const hasCompany = section.company !== null

            return (
              <div key={section.id}>
                      <SectionHeader>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                            {si > 0 && (
                              <button
                                className="ctrl-btn subtle"
                                title="Move section up"
                                aria-label={`Move section ${section.label} up`}
                                onClick={() => dispatch({ type: 'MOVE_SECTION', sectionIdx: si, direction: 'up' })}
                                style={{ color: '#fff', border: 'none', background: 'transparent', fontSize: 14, padding: '0 6px' }}
                              >
                                ↑
                              </button>
                            )}
                            {si < sections.length - 1 && (
                              <button
                                className="ctrl-btn subtle"
                                title="Move section down"
                                aria-label={`Move section ${section.label} down`}
                                onClick={() => dispatch({ type: 'MOVE_SECTION', sectionIdx: si, direction: 'down' })}
                                style={{ color: '#fff', border: 'none', background: 'transparent', fontSize: 14, padding: '0 6px' }}
                              >
                                ↓
                              </button>
                            )}
                            <button
                              className="ctrl-btn subtle"
                              title="Remove section"
                              aria-label={`Remove section ${section.label}`}
                              onClick={() => { if (window.confirm('Remove this section? This will delete all buckets inside.')) wrappedDispatch({ type: 'REMOVE_SECTION', sectionIdx: si }) }}
                              style={{ color: '#fff', border: 'none', background: 'transparent', fontSize: 14, padding: '0 6px' }}
                            >
                              ×
                            </button>
                            <div style={{ flex: 1 }}>
                              <Editable
                                value={section.label}
                                onChange={v => wrappedDispatch({ type: 'UPDATE_SECTION_LABEL', sectionIdx: si, value: v })}
                                style={{ color: '#fff' }}
                              />
                            </div>
                          </div>
                          {section.company?.totalMonths !== undefined && (
                            <div style={{ marginLeft: 12 }}>
                              <Editable
                                value={section.company.totalMonths}
                                onChange={v => wrappedDispatch({ type: 'UPDATE_COMPANY', sectionIdx: si, key: 'totalMonths', value: v })}
                                style={{ color: '#fff', textAlign: 'right' }}
                              />
                            </div>
                          )}
                        </div>
                      </SectionHeader>

                {hasCompany && (
                  <CompanyHeader company={section.company} sectionIdx={si} dispatch={wrappedDispatch} />
                )}

                <BucketTable
                  sectionIdx={si}
                  section={section}
                  dispatch={wrappedDispatch}
                  withYear={withYear}
                />
              </div>
            )
          })}

          {/* ── FOOTER ── */}
          <div style={{ textAlign: 'center', fontSize: 9, marginTop: 8, borderTop: '1px solid #ddd', paddingTop: 4 }}>
            <Editable value={footer.email} onChange={v => wrappedDispatch({ type: 'UPDATE_FOOTER', field: 'email', value: v })} />
            {' | '}
            <Editable value={footer.inst} onChange={v => wrappedDispatch({ type: 'UPDATE_FOOTER', field: 'inst', value: v })} />
          </div>

        </div>
      </div>
    </div>
  )
}
