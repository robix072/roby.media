# roby.media

A responsive video production portfolio built with Next.js App Router, React, TypeScript and plain CSS. No CMS, database, animation library, or API keys needed.

## Run locally

Requires Node.js 20.9 or newer and npm.

```powershell
cd 'D:\Programming\Folder of folders\roby-media'
npm.cmd install
npm.cmd run dev
```

Open http://localhost:3000. To check a release: `npm.cmd run lint`, `npx.cmd tsc --noEmit`, then `npm.cmd run build`. Run `npm.cmd start` to serve the production build.

## Change the content

**`src/content/site.ts` is the entry point; content is split into interchangeable typed modules.**

| What to change                                                              | Where                                         |
| --------------------------------------------------------------------------- | --------------------------------------------- |
| Name, contact inbox, navigation, headlines, paragraphs, button labels, reel | `site` object                                 |
| Work titles, descriptions, categories, cover images, optional videos        | `src/content/projects.ts`                              |
| Service descriptions and tags                                               | `src/content/packages.ts`                              |
| Process steps                                                               | `src/content/process.ts`                               |
| Colors, font, spacing, breakpoints                                          | Variables at the top of `src/app/globals.css` |
| Browser title and sharing metadata                                          | `src/app/layout.tsx`                          |
| Favicon                                                                     | `src/app/icon.svg`                            |

To add a project, duplicate an existing object and give it a unique `slug`. Filters derive automatically from project categories. The displayed work count updates automatically. Add a `video: "/videos/my-film.mp4"` property to play a film in the project dialog; omit it for an image and description.

For local images, place files under `public/images/` and use `/images/filename.jpg`. For local video, use `public/videos/` and `/videos/filename.mp4`. MP4 with H.264/AAC offers broad browser support. Optimize images and videos before uploading. The preview uses unoptimized Next Image for remote demo imagery; for a larger production portfolio, use local optimized images or configure Next Image remote patterns and remove `unoptimized`.

The page includes project filtering, native dialogs with keyboard focus containment and Escape dismissal, a mobile menu, native video controls, mail links, section reveals and gentle reel-image parallax. Reduced motion preferences disable animated scrolling and effects. There is no contact form backend: the contact links open the visitor's email client.

## Before publishing

- Replace **all concept projects, copy, sample reel and stock photography** with the agency's actual content. Demo projects do not represent real agency commissions.
- Confirm the inbox in `site.email` is real. `hello@roby.media` is a placeholder, not a configured email service.
- Demo photography loads from Unsplash; the reel uses MDN's CC0 flower video to demonstrate playback. Replace it with the actual showreel. Google Fonts supplies DM Sans; the site falls back to Arial when unavailable.
- Set the public domain and final Open Graph image in `layout.tsx` when deploying.
- Deploy as a standard Next.js app on Vercel or a Node.js host. No secrets are required. The site has not been deployed by this setup.

## Structure

`src/app/` — routes, metadata and global styles.  
`src/components/portfolio.tsx` — page sections and interactive behavior.  
`src/content/site.ts` — editable content and typed project schema.  
`public/` — locally hosted assets.

## Swap service packages

Edit `src/content/packages.ts`: replace or reorder entries, keeping each `id` unique. Each package supports `title`, `description`, `tags`, optional `price` (a display string), and optional `inclusions` (a string list). No prices or deliverables are invented for the existing offerings. Changes appear through Next.js hot reload during development; production changes require rebuilding and deploying.

```ts
{ id: "your-package", title: "Your package", description: "What you offer",
  tags: ["Video"], price: "Your agreed pricing", inclusions: ["Your deliverable"] }
```

The palette uses `--paper` (#141412), `--surface` (#1e1e1a), and `--accent` (#f4d34e) in `src/app/globals.css`.
