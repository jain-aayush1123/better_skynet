import React, { useRef, useState, useEffect } from 'react'

function sanitizeHtml(html) {
  const tmp = document.createElement('div')
  tmp.innerHTML = html || ''
  const allowed = new Set(['B', 'I', 'SUP', 'SUB'])

  function clean(node) {
    for (let i = node.childNodes.length - 1; i >= 0; i--) {
      const child = node.childNodes[i]
      if (child.nodeType === 3) continue // text
      if (child.nodeType === 1) {
        if (!allowed.has(child.nodeName)) {
          while (child.firstChild) node.insertBefore(child.firstChild, child)
          node.removeChild(child)
        } else {
          clean(child)
        }
      } else {
        node.removeChild(child)
      }
    }
  }

  clean(tmp)
  return tmp.innerHTML
}

export default function ResumeLine({
  maxWidthPx = 600,
  fontFamily = 'Georgia, serif',
  fontSizePx = 11,
  fontWeight = 400,
  letterSpacingPx = 0,
  placeholder = '',
  onChange,
  initialHtml = '',
  style = {},
  ...rest
}) {
  const inputRef = useRef(null)
  const measurerRef = useRef(null)
  const [percentage, setPercentage] = useState(0)

  function measure() {
    const inp = inputRef.current
    const meas = measurerRef.current
    if (!inp || !meas) return
    meas.innerHTML = inp.innerHTML || ''
    // determine effective max width: prefer explicit prop, else use input's visual width
    const inputRect = inp.getBoundingClientRect()
    const effectiveMax = (maxWidthPx && maxWidthPx > 0) ? maxWidthPx : (inputRect.width || 1)
    const measuredWidth = meas.getBoundingClientRect().width || 0
    const pct = Number.isFinite(measuredWidth) ? (measuredWidth / effectiveMax) * 100 : 0
    const clamped = Math.max(0, Math.min(1000, pct))
    setPercentage(clamped)
    if (onChange) onChange(inp.innerHTML || '', clamped)
  }

  useEffect(() => {
    if (inputRef.current && inputRef.current.innerHTML !== initialHtml) {
      inputRef.current.innerHTML = initialHtml || ''
    }
    requestAnimationFrame(() => measure())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialHtml])

  useEffect(() => {
    function onMeasureEvent() { requestAnimationFrame(() => measure()) }
    window.addEventListener('resume-measure', onMeasureEvent)
    return () => window.removeEventListener('resume-measure', onMeasureEvent)
  }, [])

  function handleInput() { measure() }
  function handleKeyDown(e) { if (e.key === 'Enter') e.preventDefault() }

  function handlePaste(e) {
    e.preventDefault()
    const cb = e.clipboardData || window.clipboardData
    let html = cb && cb.getData && cb.getData('text/html')
    if (!html) {
      const text = cb && cb.getData && cb.getData('text/plain') || ''
      html = text.replace(/\n/g, '')
    }
    const cleaned = sanitizeHtml(html)
    document.execCommand('insertHTML', false, cleaned)
    requestAnimationFrame(() => measure())
  }

  function exec(cmd) { document.execCommand(cmd); requestAnimationFrame(() => measure()) }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ position: 'relative' }}>
          <div
            ref={inputRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            data-placeholder={placeholder}
            style={{
              minHeight: 18,
              outline: 'none',
              fontFamily,
              fontSize: fontSizePx,
              fontWeight,
              letterSpacing: `${letterSpacingPx}px`,
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              overflowWrap: 'anywhere',
              width: '100%',
              ...style
            }}
            {...rest}
          />
          {placeholder && (inputRef.current ? inputRef.current.innerHTML === '' : percentage === 0) && (
            <div style={{ position: 'absolute', pointerEvents: 'none', left: 4, top: 0, color: '#888', fontSize: fontSizePx }}>{placeholder}</div>
          )}
        </div>
      </div>

      <div ref={measurerRef} style={{ position: 'absolute', visibility: 'hidden', whiteSpace: 'nowrap', top: -9999, left: -9999, fontFamily, fontSize: fontSizePx, fontWeight, letterSpacing: `${letterSpacingPx}px` }} />
    </div>
  )
}
