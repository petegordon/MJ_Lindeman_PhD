# Leave a note for MJ

Notes on [mj.petegordon.com](https://mj.petegordon.com) are files in this repository. You add one with a pull request, and it appears on the site once it's merged.

## The quick way (in the browser)

1. Open [a new file in `_comments/`](https://github.com/petegordon/MJ_Lindeman_PhD/new/main/_comments). GitHub forks the repository for you.
2. Name the file `YYYY-MM-DD-your-github-name.txt`, for example `2026-12-20-octocat.txt`.
3. Paste this and fill it in:

   ```text
   ---
   name: Your Name
   github: your-github-name
   date: 2026-12-20
   ---
   Your note here. Plain text; line breaks are kept.
   ```

4. Choose **Propose changes**, then **Create pull request**.

Add `photo: columbus-skyline-night` (an `id` from `_data/photos.yml`) if your note is about one photo.

## Adding a photo

1. Save the photo as a **.jpg** (iPhone HEIC photos don't show in most browsers: export or share them as JPG first). Name it with lowercase letters, numbers and dashes, like `apple-picking-2024.jpg`. Put it in `images/` and a copy about 800 pixels wide, with exactly the same name, in `images/thumbs/`.
2. Add an entry to `_data/photos.yml` with an `id`, the `file` name, `alt` text describing the photo, a short `caption`, and optional `tags` such as `[grandchildren]` or `[grandmothers]` (each tag becomes a filter button).
3. Only share photos that are yours to share, and that everyone in them is happy to have online. Remove location data first (most phones add it).

## Rules

- One new file per note. A check runs on every pull request and explains anything it doesn't accept.
- Notes are shown as plain text: no HTML.
- Be kind. Pete reviews every pull request before it's merged.
