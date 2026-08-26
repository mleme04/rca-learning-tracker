# Revenue Cloud Learning Tracker — local setup

A spaced-repetition tracker for Salesforce Revenue Cloud Advanced / Agentforce
Revenue Management, with a built-in library of release features from Winter '25
(252) through Summer '26 (262).

## One-time setup

1. **Install Node.js** if you don't have it. Get the LTS build from
   <https://nodejs.org>. Accept the defaults. To confirm it worked, open a
   terminal and run `node -v` — you should see a version number.

2. **Open this folder in VS Code.** File → Open Folder → pick `rca-tracker`.

3. **Open the built-in terminal.** Terminal → New Terminal (or `` Ctrl+` `` /
   `` Cmd+` ``). It opens already pointed at this folder.

4. **Install the dependencies:**

   ```
   npm install
   ```

   This downloads React, Tailwind and the icon library into a `node_modules`
   folder. It runs once, takes about a minute, and prints a summary when done.

## Running it

```
npm run dev
```

The terminal prints a local address, usually <http://localhost:5173>.
`Ctrl+click` it, or paste it into a browser. Edits you save to
`src/App.jsx` appear in the browser immediately — no restart needed.

Press `Ctrl+C` in the terminal to stop the server.

## Where your data lives

In the Claude artifact this used `window.storage`. Locally,
`src/storage-shim.js` maps those same calls onto the browser's `localStorage`,
so your review queue is saved in whichever browser you open it in, on this
machine only. Clearing site data for `localhost` wipes the queue. Nothing is
sent anywhere.

## Making a shareable build

```
npm run build
```

Produces a `dist/` folder of plain static files. Drop it on any web host, an
internal site, or open it through a local server. `npm run preview` serves the
built version locally so you can check it before sharing.

## Files worth knowing

| File | What it's for |
| --- | --- |
| `src/App.jsx` | The whole tracker — UI plus the release library data |
| `src/storage-shim.js` | Makes saving work outside the Claude artifact |
| `src/main.jsx` | Mounts the app into the page |
| `src/index.css` | Loads Tailwind and sets the dark background |
| `index.html` | The page shell |
| `vite.config.js` | Build config for React and Tailwind |

To add or edit release entries, find the `LIBRARY` array near the top of
`src/App.jsx`. Each entry has a `current` state, a `timeline`, a `why`, and a
`links` list.

## If something goes wrong

- **`npm` not recognised** — Node.js isn't installed, or the terminal was open
  before you installed it. Close and reopen VS Code.
- **Port already in use** — another dev server is running. Stop it, or run
  `npm run dev -- --port 5174`.
- **Blank page** — open the browser console (F12) and read the first error.
  A missing `node_modules` folder means `npm install` hasn't finished.

## Recommended VS Code extensions

- **ES7+ React/Redux/React-Native snippets** — shortcuts for React syntax
- **Tailwind CSS IntelliSense** — autocompletes and previews the utility classes
- **Prettier** — auto-formats on save so the file stays readable
