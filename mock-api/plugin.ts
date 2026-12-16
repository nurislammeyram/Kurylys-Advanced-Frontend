import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Connect, Plugin } from 'vite';
import { today } from '../src/shared/lib/date.ts';
import { createDatabase, password, type Work } from './data.ts';

/**
 * A small REST API that runs inside the Vite server under /api.
 * Data lives in memory and returns to the seed when the server restarts.
 *
 * The x-mock-failure header ("writes" or "all") makes it answer 503, which is
 * how the Settings page demonstrates error handling. Session routes ignore it,
 * otherwise the user could not sign in to turn it off.
 */
export function mockApi(): Plugin {
  const middleware = createMiddleware();
  return {
    name: 'mock-api',
    configureServer: (server) => void server.middlewares.use('/api', middleware),
    configurePreviewServer: (server) => void server.middlewares.use('/api', middleware),
  };
}

const LATENCY_MS = 450;

class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

function createMiddleware(): Connect.NextHandleFunction {
  const db = createDatabase();
  const tokens = new Set<string>();

  function findWork(id: string): Work {
    const work = db.works.find((item) => item.id === id);
    if (!work) throw new HttpError(404, 'This work no longer exists.');
    return work;
  }

  function checkWork(work: Work) {
    if (!work.name?.trim()) throw new HttpError(422, 'Enter a name for the work.');
    if (work.end < work.start) throw new HttpError(422, 'The end date is before the start date.');
    if (!(work.progress >= 0 && work.progress <= 100))
      throw new HttpError(422, 'Progress must be between 0 and 100.');
  }

  /** Returns the response body; undefined means 204 No Content. */
  async function handle(req: IncomingMessage): Promise<unknown> {
    const route = `${req.method} ${req.url?.split('?')[0]}`;
    const body = await readBody(req);
    const token = req.headers.authorization?.replace('Bearer ', '') ?? '';

    if (route === 'POST /session') {
      if (body.email !== db.user.email || body.password !== password)
        throw new HttpError(401, 'Wrong email or password.');
      const created = crypto.randomUUID();
      tokens.add(created);
      return { token: created, user: db.user };
    }

    if (!tokens.has(token)) throw new HttpError(401, 'Your session has ended. Sign in again.');

    switch (route) {
      case 'GET /session':
        return db.user;
      case 'DELETE /session':
        tokens.delete(token);
        return undefined;
      case 'PATCH /profile': {
        const { name, position, phone } = body as Record<string, string>;
        if (!name?.trim()) throw new HttpError(422, 'Enter your name.');
        Object.assign(db.user, { name, position, phone });
        return db.user;
      }
    }

    const failure = req.headers['x-mock-failure'];
    if (failure === 'all' || (failure === 'writes' && req.method !== 'GET'))
      throw new HttpError(503, 'The server is temporarily unavailable.');

    switch (route) {
      case 'GET /schedule':
        return { sites: db.sites, crews: db.crews, works: db.works };
      case 'POST /works': {
        const work = { ...body, id: crypto.randomUUID(), progress: 0 } as Work;
        checkWork(work);
        db.works.push(work);
        return work;
      }
      case 'GET /progress-log':
        return db.progressLog;
      case 'GET /notifications':
        return db.notifications;
      case 'POST /notifications/read':
        db.notifications.forEach((item) => (item.read = true));
        return undefined;
    }

    const workId = /^(?:PATCH|DELETE) \/works\/([\w-]+)$/.exec(route)?.[1];
    if (!workId) throw new HttpError(404, 'Unknown API route.');
    const work = findWork(workId);

    if (req.method === 'DELETE') {
      db.works = db.works.filter((item) => item !== work);
      db.progressLog = db.progressLog.filter((entry) => entry.workId !== work.id);
      return undefined;
    }

    const updated = { ...work, ...body, id: work.id } as Work;
    checkWork(updated);
    if (updated.progress !== work.progress) {
      const date = today();
      db.progressLog = db.progressLog.filter((e) => e.workId !== work.id || e.date !== date);
      db.progressLog.push({ workId: work.id, date, progress: updated.progress });
    }
    return Object.assign(work, updated);
  }

  function send(res: ServerResponse, status: number, body?: unknown) {
    res.statusCode = status;
    if (body !== undefined) res.setHeader('Content-Type', 'application/json');
    res.end(body === undefined ? undefined : JSON.stringify(body));
  }

  return (req, res) => {
    setTimeout(() => {
      handle(req).then(
        (body) => send(res, body === undefined ? 204 : 200, body),
        (error) =>
          send(res, error instanceof HttpError ? error.status : 400, {
            message: error instanceof HttpError ? error.message : 'The request is malformed.',
          }),
      );
    }, LATENCY_MS);
  };
}
