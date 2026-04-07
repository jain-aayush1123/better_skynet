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
        background: 'linear-gradient(90deg, rgba(11,61,145,0.95), rgba(42,108,255,0.95))',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 8px 30px rgba(8,30,80,0.28)',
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
          <button
            onClick={() => window.print()}
            className="topbar-btn primary"
            style={{ padding: '8px 14px', borderRadius: 999, fontWeight: 600 }}
          >
            Export PDF
          </button>

          <button
            onClick={handleAddSection}
            className="topbar-btn secondary"
            style={{ padding: '8px 12px', borderRadius: 999, fontWeight: 600 }}
          >
            + Add Section
          </button>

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
                <div style={{ width: 44, height: 24, background: hideControls ? 'linear-gradient(90deg,#2a6cff,#1e40ff)' : 'rgba(255,255,255,0.12)', borderRadius: 999, transition: 'background 220ms ease' }}>
                  <div style={{
                    width: 20, height: 20, background: '#fff', borderRadius: '50%', transform: hideControls ? 'translateX(20px)' : 'translateX(2px)',
                    transition: 'transform 220ms ease, box-shadow 220ms', boxShadow: '0 3px 8px rgba(8,30,80,0.24)'
                  }} />
                </div>
              </div>
            </label>
          </div>
        </div>

      </div>

      <style>{`
        .topbar-btn { border: none; cursor: pointer; background: rgba(255,255,255,0.08); color: #fff; transition: transform .16s ease, filter .16s ease; }
        .topbar-btn:hover { transform: translateY(-2px) scale(1.02); filter: brightness(1.06); }
        .topbar-btn.primary { background: linear-gradient(90deg,#2a6cff,#1e40ff); box-shadow: 0 8px 24px rgba(34,86,255,0.18); color: #fff; }
        .topbar-btn.secondary { background: rgba(255,255,255,0.08); color: #fff; }
        @media (max-width: 640px) {
          .topbar-btn { padding: 6px 10px; font-size: 13px }
        }
      `}</style>
    </div>
  )
}
