import React from 'react'

export default function TopBar({ hideControls, setHideControls, wrappedDispatch }) {
  function handleAddSection() {
    const label = window.prompt('New section label', 'New Section')
    if (!label) return
    const withYear = window.confirm('Include Year column for points? OK = Yes, Cancel = No')
    wrappedDispatch({ type: 'ADD_SECTION', label, withYear })
  }

  return (
    <div style={{ position: 'sticky', top: 8, zIndex: 200, display: 'flex', justifyContent: 'center' }}>
      <div style={{
        width: '100%', maxWidth: 1200, margin: '0 12px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        padding: '10px 16px',
        borderRadius: 12,
        background: 'linear-gradient(90deg,#0f3a72,#2563eb)',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 10px 36px rgba(8,30,80,0.32)',
        backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
        fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial',
      }}>

        {/* Left: App title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            fontWeight: 600, fontSize: 16, color: '#FFFFFF', letterSpacing: 0.2, textShadow: '0 1px 0 rgba(0,0,0,0.12)'
          }}>
            SkyNet 2.0
          </div>
        </div>

        {/* Right: Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>Hide Controls</span>
              <div style={{ position: 'relative' }}>
                <input
                  aria-label="Hide Controls"
                  type="checkbox"
                  checked={hideControls}
                  onChange={e => setHideControls(e.target.checked)}
                  style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
                />
                <div
                  onClick={() => setHideControls(!hideControls)}
                  role="switch"
                  aria-checked={hideControls}
                  style={{
                    width: 48,
                    height: 26,
                    borderRadius: 999,
                    padding: 3,
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'all 220ms ease',
                    background: hideControls ? 'linear-gradient(90deg,#60A5FA,#3B82F6)' : 'rgba(255,255,255,0.12)',
                    boxShadow: hideControls ? '0 0 16px rgba(96,165,250,0.6)' : '0 4px 20px rgba(0,0,0,0.12)'
                  }}
                >
                  <div style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: '#fff',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.16)',
                    transform: hideControls ? 'translateX(22px)' : 'translateX(0px)',
                    transition: 'transform 220ms ease'
                  }} />
                </div>
              </div>
            </label>
          </div>
          
          {/* Formatting toolbar (B, I, sup, sub) moved to top bar */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginLeft: 8 }} className="no-print">
            <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('bold'); window.dispatchEvent(new Event('resume-measure')) }} style={{ cursor: 'pointer', padding: '6px 8px', borderRadius: 6 }}>B</button>
            <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('italic'); window.dispatchEvent(new Event('resume-measure')) }} style={{ cursor: 'pointer', padding: '6px 8px', borderRadius: 6 }}>I</button>
            <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('superscript'); window.dispatchEvent(new Event('resume-measure')) }} style={{ cursor: 'pointer', padding: '6px 8px', borderRadius: 6 }}>x²</button>
            <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('subscript'); window.dispatchEvent(new Event('resume-measure')) }} style={{ cursor: 'pointer', padding: '6px 8px', borderRadius: 6 }}>x₂</button>
          </div>

          <button
            onClick={handleAddSection}
            className="topbar-btn secondary"
            style={{ padding: '8px 12px', borderRadius: 999, fontWeight: 600 }}
          >
            + Add Section
          </button>
          <button
            onClick={() => window.print()}
            className="topbar-btn primary"
            style={{ padding: '8px 14px', borderRadius: 999, fontWeight: 600 }}
          >
            Export PDF
          </button>

          
        </div>

      </div>

      <style>{`
        .topbar-btn { border: none; cursor: pointer; background: rgba(255,255,255,0.06); color: #fff; transition: transform .16s ease, filter .16s ease; box-shadow: 0 4px 20px rgba(0,0,0,0.12); }
        .topbar-btn:hover { transform: translateY(-2px) scale(1.02); filter: brightness(1.06); box-shadow: 0 10px 30px rgba(0,0,0,0.16); }
        .topbar-btn.primary { background: #ffffff; color: #0f3a72; box-shadow: 0 10px 30px rgba(16,24,40,0.18); }
        .topbar-btn.primary:hover { transform: translateY(-2px) scale(1.03); box-shadow: 0 16px 40px rgba(16,24,40,0.22); }
        .topbar-btn.secondary { background: rgba(255,255,255,0.06); color: #fff; backdrop-filter: blur(6px); border: 1px solid rgba(255,255,255,0.12); }
        .topbar-btn.secondary:hover { background: rgba(255,255,255,0.12); }
        @media (max-width: 640px) {
          .topbar-btn { padding: 6px 10px; font-size: 13px }
        }
      `}</style>
    </div>
  )
}
