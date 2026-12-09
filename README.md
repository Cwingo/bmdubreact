# BMDub Network

**[Visit the live BMW build registry](https://cwingo.github.io/bmdubreact/)**

I started BMDub to see what goes into a BMW build beyond the photos. In the [build registry](https://cwingo.github.io/bmdubreact/explore/), you can search by chassis, owner, or modification and open a build sheet to see the setup. The [leaderboard](https://cwingo.github.io/bmdubreact/leaderboard/) compares owner-reported wheel horsepower and 60–130 mph times.

The frontend uses React, React Router, and Vite on GitHub Pages. An [Express API](https://github.com/Cwingo/bmdub-server) on Render reads builds, parts, and live totals from MongoDB Atlas. While the API wakes up, visitors can still browse a labeled archive.

## Run locally

With Node.js 22.12 or later in the 22.x line installed, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints, usually [localhost:5173/bmdubreact/](http://localhost:5173/bmdubreact/). The frontend uses the public API by default, so submitting a build from a local browser will publish it to the live registry. To test submissions against a local backend, set `VITE_API_URL=http://localhost:3000` in `.env.local` and restart Vite. Keep MongoDB credentials on the server.

## Test, build, and deploy

| Command | What it does |
| --- | --- |
| `npm test` | Run the Vitest suite once. |
| `npm run test:watch` | Rerun tests as files change. |
| `npm run build` | Create the production site in `build/`, including entry points for direct links. |
| `npm run preview` | Serve the production build locally after building. |
| `npm run deploy` | Build the site and publish it to the `gh-pages` branch. |
