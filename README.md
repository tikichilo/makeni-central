# Makeni Central Seventh-day Adventist Church

Open [the desktop screenshot](previews/desktop.jpg) or [the mobile screenshot](previews/mobile.jpg) to see the homepage immediately.

## Preview the website

Use Node.js 24 and npm. Open a terminal in the extracted folder that contains `package.json`.

```sh
npm ci
npm run preview
```

Visit [http://127.0.0.1:4173](http://127.0.0.1:4173). Stop the preview with Ctrl+C. You can run both websites' previews at once. The preview listens on your computer only, ignores `.env`, serves pages from `public` and rejects all submissions. Live Facebook sermons are unavailable here; use the full server to load them. Some photos and embedded maps may still request online content.

## Run the full application

1. Keep a backup of the existing website, private environment configuration and media. Apply these files to a fresh working copy of the project. Keep your original Git history.
2. Restore your private `.env` alongside `server.js` or use your hosting provider's environment settings. Keep secrets out of `public`. Use this site's own database and settings.
3. Merge any omitted media into the existing folders, keeping the new assets. See the media notes below.
4. Run `npm start`. The server defaults to [http://localhost:3000](http://localhost:3000). Assign distinct `PORT` values in the two projects to run both full servers locally.
5. Try the site on staging with your own credentials before publishing it. Use `NODE_ENV=production` on the HTTPS host.

Compiled CSS and locally served fonts and scripts are included. Run `npm run build` after changing Tailwind classes or source styles. Run `npm test` for the four local preview tests. No database migration is required for this release.

## Restore your configuration

| Setting | Purpose |
| --- | --- |
| `MONGO_URI` | Existing MongoDB database |
| `ADMIN_PASSWORD`, `ADMIN_TOKEN_SECRET` | Existing administrative API. Use at least 32 random characters for the token secret. |
| `CLOUDINARY_URL` or `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` | Uploads for gallery, posters and recaps |
| `FACEBOOK_PAGE_ID`, `FACEBOOK_ACCESS_TOKEN` | Facebook live status and recent sermon videos |
| `ALLOWED_ORIGINS` | Comma-separated extra origins if your admin interface runs elsewhere |
| `PORT`, `NODE_ENV` | Runtime settings |

The Sermons list needs a valid Facebook Page access token with permission to read the Page's videos and posts. If the token is revoked or becomes invalid, replace it in the server's environment settings and restart the app. Keep the token server-side; never add it to browser code.

## Media and content

- Keep `public/image-map.json` with the existing Cloudinary mapping. Preserve `public/images`, `public/slideshow` and `public/dorcas`. The original media migration script remains an optional maintenance tool. Starting the app does not run it.
- The opening sunset and cross image is an illustration. Its responsive versions live in `public/assets/dawn.webp` and `public/assets/dawn-sm.webp`. Subsequent slides use church photographs, with the remote collection rotating in after the first cycle.
- `public/gallery.js` uses local photos when the gallery has no entries or the API is unavailable. Once entries exist, the server gallery takes priority. The Sabbath School section keeps its built-in lesson and a link to the current source when the weekly feed is unavailable.
- Update the search index in `public/assets/directory.json` if you add pages. The AMO page draws on the supplied ministry description. Check names, contact numbers and service times before publishing.

## Changes and verification

The redesign includes shared navigation and search, a ministry finder, a mobile gallery, swipe controls, local fonts, responsive WebP artwork, locally compiled Tailwind CSS, a local Three.js build and keyboard-accessible dialogs. The calendar export uses Lusaka time regardless of the visitor's time zone. Friday Vespers is accepted by the visit API.

The 27 pages were checked in Chromium at phone, tablet and desktop widths. Testing used an isolated MongoDB database for visits and youth posts. Search, lesson switching with sample feed data, gallery controls, Google Calendar links and calendar downloads were exercised. The updated layout keeps the administrative API. A separate church admin application was not part of this source package.

On staging, verify Facebook video playback, the external lesson feed, a Cloudinary upload, live contact links, maps and your existing admin connection. This package contains no production data export or credentials. Third-party font and script licences are beside the files in `public/fonts` and `public/vendor`.
