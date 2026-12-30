# Ricky's portfolio

Live at https://ricky-neon.vercel.app

React 18, TypeScript and Vite, styled with plain CSS in `src/index.css`.

```bash
npm install
npm run dev      # http://localhost:8080
npm run build    # production build in dist/, with every page pre-rendered
```

## Editing content

All content lives in `src/data/`:

- `profile.ts`: name, email, education, certifications
- `projects.ts`: projects; `board.ts` holds each project's block diagram and the hero board links
- `experience.ts`: jobs, awards and disclosures
- `skills.ts`, `hardware.ts`: toolbox
- `blogs.ts`: posts
- `social.ts`: links

The résumé is `src/components/Ricky_Resume.pdf`. Replace the file and rebuild to update it.

Page sections are in `src/components/site/`. `public/images/share.png` is the link preview image; a post can have its own at `public/images/posts/<post id>.png` (1200x630).
