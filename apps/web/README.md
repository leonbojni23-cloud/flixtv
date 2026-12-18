# FLIXTV Web / PWA

This directory contains the production web app served by Railway.

## Playback

BingeAPI is the only movie and series player:

- Movie: `https://bingeapi.st/embed/movie/{tmdbId}`
- Episode: `https://bingeapi.st/embed/tv/{tmdbId}/{season}/{episode}`

The PWA uses BingeAPI's built-in playback, subtitles, resume, and episode progression. It has no alternate VOD provider or native HLS player. TMDB remains the metadata and catalogue API.

## Local development

From this directory:

```bash
node server.js
```

Open `http://localhost:8080`. The `/health` endpoint is used for service health checks.

The root repository's `npm run dev` is a separate webOS preview workflow; it does not launch this PWA.
