# X3NON · Saran Surya

My cybersecurity portfolio at [x3non.me](https://x3non.me). It includes eight projects, interactive examples with illustrative data, credentials and contact links.

## Local preview

Run `python3 -m http.server 8080 --directory dist` and open http://localhost:8080.

## Editing

- Edit page content in `dist/index.html`, styles in `dist/style.css` and motion in `dist/script.js`.
- Update project diagrams in `render-examples.cjs` and run `node render-examples.cjs` from the repository root. Keep the diagrams in the same order as the projects. Commit the generated HTML with the changes.
- Netlify serves the checked-in `dist` directory directly. No build command or API keys are required.

Font licenses are in `dist/licenses.txt`.
