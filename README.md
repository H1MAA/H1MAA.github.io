# Ibrahim Hamoda's website

Static site built with Astro and deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Where things live

- `src/data/profile.json`: name, title, bio, experience, education, contact.
- `src/content/projects/*.mdx`: one file per project. `hasPage: true` gives it a page at `/work/<file name>/`; the body is the write-up.
- `public/img/`: photos and images (credits are in the captions and on each project page).
- `src/themes/`: the designs. `THEME` in `src/site.config.ts` picks the live one (Frames); `/preview/<theme>/` shows them all while `SHOW_THEME_PREVIEWS` is true.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local preview at http://localhost:4321 |
| `npm run verify` | Unit tests, build checks (writing rules, structure, search tags) and browser tests (accessibility, phone width) |
| `npm run check:launch` | Fails while placeholder text, draft markers, previews or a missing or unsafe CV remain |
| `npm run sync:cv -- <pdf> [public email]` | Copies a CV to `public/cv.pdf`, refusing one with a phone number or another email |
