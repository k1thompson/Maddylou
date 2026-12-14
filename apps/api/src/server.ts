import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { app } from './app.js';

// In production the built web app is served from the same Cloud Run service.
const webDist = process.env.WEB_DIST ?? '../web/dist';
app.use('/*', serveStatic({ root: webDist }));
app.get('*', serveStatic({ path: `${webDist}/index.html` }));

const port = Number(process.env.PORT ?? 8080);
serve({ fetch: app.fetch, port }, () => console.log(`LetPlay API on :${port}`));
