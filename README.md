# nvim-portfolio

A Neovim-inspired, terminal-based developer portfolio for **Anandram Mohan** — featuring an animated code-wall intro, interactive editor with keyboard-first navigation (`j`/`k`, `:theme`, `enter`), 8 built-in color schemes, live GitHub contribution data, and zero build dependencies (pure HTML, CSS, and ES modules).

- **Live Website:** [https://nvim.anandram.me](https://nvim.anandram.me)
- **Main Portfolio:** [https://anandram.me](https://anandram.me)
- **Source Template:** [pavanjoshi914/dev-portfolio-template](https://github.com/pavanjoshi914/dev-portfolio-template)

---

## Local Development

No Node build step or backend server is required at runtime. To preview locally with `Cache-Control: no-store`:

```sh
python3 serve.py
```

Open `http://localhost:8767/` (intro) and `http://localhost:8767/site/` (editor). You can also pass a custom port, e.g. `python3 serve.py 8770`.

### Updating Portfolio Data

Personal content lives in `portfolio.config.json`. To refresh static JSON files and live GitHub stats (`github-snapshot.json`, `site/months.json`, `site/stack.json`, `wall.json`, `wall.txt`):

```sh
# Offline mode (syncs portfolio.config.json locally)
node scripts/build-data.mjs

# Online mode (fetches live GitHub repos, languages, contributions & code wall via `gh` CLI)
node scripts/build-data.mjs --fetch-github
```

> **Note:** Online mode requires the [GitHub CLI (`gh`)](https://cli.github.com/) to be installed and authenticated (`gh auth login`). `serve.py` and `scripts/` are local development/data-generation tools only and are not used in production.

---

## Deployment (GitHub Pages + Custom Subdomain)

This repository deploys automatically as a static site to GitHub Pages via [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml):

- **Trigger:** Pushes to `main` or manual `workflow_dispatch`
- **Custom Domain:** Configured via [`CNAME`](./CNAME) (`nvim.anandram.me`) at root `/`
- **Actions used:** `actions/checkout@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`

### DNS Configuration

To point the `nvim` subdomain to GitHub Pages without affecting the root domain (`anandram.me`):

| Type | Host | Target | TTL |
|---|---|---|---|
| `CNAME` | `nvim` | `arenredd.github.io` | Automatic |

Once DNS propagates, enable **Enforce HTTPS** in the repository's **Settings → Pages** panel.

---

## Project Structure

| Path | Purpose |
|---|---|
| `index.html`, `glimpse.js`, `glimpse.css` | Landing intro with animated code wall and `:theme` switcher (`/`) |
| `site/` | Interactive Neovim/terminal-style editor (`/site/`) |
| `assets/`, `intros/` | Bundled fonts and shared intro styles/helpers |
| `portfolio.config.json` | Personal config (identity, links, work, projects, achievements) |
| `github-snapshot.json`, `site/months.json`, `site/stack.json` | Pre-baked GitHub stats, monthly commit history, and language/tool stack |
| `themes.json`, `wall.json`, `wall.txt`, `favicon.svg` | Built-in color themes, code wall snippets, and site icon |
| `CNAME` | Custom subdomain (`nvim.anandram.me`) for GitHub Pages |
| `.github/workflows/deploy.yml` | GitHub Actions workflow for GitHub Pages deployment |
| `serve.py`, `scripts/` | Local dev server and offline/GitHub data-generation scripts |

---

## License

This project is licensed under the [MIT License](./LICENSE) (original template copyright © 2026 Pavan Joshi).
