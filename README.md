# Purchase Bill Maker (React)

A small React app that makes purchase bills in the same layout as the sample bill:
PURCHASE header, seller and supplier blocks, goods table, Less/Add charges,
total, amount in words (Indian lakh/crore format) and a PAID stamp.

## Run it

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173).

To build a static version for any web host:

```bash
npm run build
```

Printing: click **Print / PDF** and choose "Save as PDF" in the print dialog.

## Notes

- Saved bills are kept in the browser's local storage on this computer only.
- Files:
  - `src/App.jsx` – form, saving and loading
  - `src/Bill.jsx` – the bill layout
  - `src/utils.js` – totals, amount in words, formatting
  - `src/styles.css` – screen and print styles
