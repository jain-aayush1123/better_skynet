# Resume Generator (React)

Minimal Vite + React app porting the single-file resume generator into a React component.

Run:

```bash
npm install
npm run dev
```

Open http://localhost:5173

Notes:
- The app preserves the A4-width card and table-based layout.
- All editable fields use contentEditable and update the in-memory `resumeData` state.
- Export uses `window.print()` — printing uses A4 @media print rules in CSS.
