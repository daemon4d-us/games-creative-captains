# games-creative-captains

Landing page for Creative Captains, the game studio behind Vocal Flight and Little Mozarts.
Served from Firebase Hosting at https://creativecaptains.com
(also at https://www.creativecaptains.com and https://games.creativecaptains.com).

- `public/` is the whole site: static HTML, CSS and JS, no build step.
- `firebase.json` holds the hosting config (clean URLs, security headers, caching).

## Local preview

    firebase emulators:start --only hosting

## Deploy

    firebase deploy --only hosting
