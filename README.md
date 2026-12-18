# Vishnu PV — Creative Portfolio

A responsive Next.js portfolio for video editing, video production, and digital marketing. Project metadata lives in `src/data/projects.js`. Add entries there with an `id`, `title`, `category`, `description`, original `youtubeUrl`, `youtubeVideoId`, `previewEnabled`, `aspectRatio`, and `featured` flag. Gallery cards open the original video in a new tab. Muted, looping YouTube previews are loaded only as cards approach the viewport; YouTube thumbnail covers and a designed fallback remain beneath the player.

## Run locally

Install dependencies with `npm install`, then run `npm run dev`. Use `npm run build` to create the production build and `npm start` to serve it.

The contact form validates fields in the browser and opens a prefilled WhatsApp message. Replace the illustrated portrait placeholder with a portrait asset when one is available. Motion respects reduced-motion preferences.
