# FLIXTV

FLIXTV is a movie and TV catalogue for LG webOS, desktop browsers, and mobile browsers.

## Architecture

- `apps/web`: responsive PWA served by the production Railway service.
- `apps/webos/application`: native webOS package UI and Magic Remote navigation.
- TMDB supplies catalogue metadata, title artwork, seasons, and episode data.
- **BingeAPI is the only movie and series playback provider** on both platforms.
- FLIXTV does not host or proxy movie/series video files.

BingeAPI embeds are built from TMDB IDs:

- Movies: `https://bingeapi.st/embed/movie/{tmdbId}`
- Episodes: `https://bingeapi.st/embed/tv/{tmdbId}/{season}/{episode}`

The web and webOS integrations use BingeAPI's own subtitle, resume, episode progression, and internal server failover features. There is no CineSRC, Videasy, StreamIMDb, YapGrid, HLS resolver, or alternate movie/series player fallback.

The separate live-sports page is an independent feature and is not used as a movie/series provider.

## Production deployment

Railway project: `imaginative-fascination`  
Service: `flixtv`  
Environment: `production`  
Source: GitHub `main`  
Service root: `apps/web`  
Start command: `node server.js`

Production URL:

`https://flixtv-production.up.railway.app`

The server exposes `/health` for its health check. Changes pushed to `main` are deployed by Railway's GitHub integration.

## Local web development

Requires Node.js 20 or newer.

```bash
cd apps/web
node server.js
```

Open `http://localhost:8080`.

Configure TMDB using the existing local settings flow. Never commit private keys.

## LG webOS

See [apps/webos/application/README.md](apps/webos/application/README.md) for local preview and packaging instructions. The webOS app uses the same TMDB catalogue and BingeAPI for all movie and episode playback.
