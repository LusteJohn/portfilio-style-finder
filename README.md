# Portfolio style finder

React + Vite site that helps developers pick a UI style for their portfolio. Icons come from `lucide-react`.

## Run it
```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

## Where things live
- `src/data.js`: the styles (`S`), quiz questions (`Q`), and effort labels. Add a new style by adding an object to `S`.
- `src/App.jsx`: page sections and components.
- `src/styles.css`: all styling, with light and dark theme tokens.
