import { createContainer } from '../../src/http/composition/createContainer.js';
import { buildModuleRoutes } from '../../src/http/composition/registerModules.js';
import { createApp } from '../../src/http/app.js';

describe('HTTP Composition Root (Phase 4)', () => {
  it('createContainer provides default adapters and honors injected seams', () => {
    const customMailer = { sendVerificationEmail: async () => {} };
    const customClock = { now: () => new Date('2026-12-08T00:00:00Z') };

    const deps = createContainer({ mailer: customMailer, clock: customClock });

    expect(deps.mailer).toBe(customMailer);
    expect(deps.clock).toBe(customClock);
    expect(deps.studentRepository).toBeDefined();
    expect(deps.projectRepository).toBeDefined();
    expect(deps.applicationRepository).toBeDefined();
    expect(deps.tokenSigner).toBeDefined();
  });

  it('buildModuleRoutes mounts all 10 API route prefixes in order', () => {
    const deps = createContainer();
    const noop = (_req, _res, next) => next();

    const routes = buildModuleRoutes(deps, {
      requireAuth: noop,
      requireVerified: noop,
      requireAdmin: noop,
    });

    expect(routes.map(([mountPath]) => mountPath)).toEqual([
      '/auth',
      '/students',
      '/projects',
      '/applications',
      '/matching',
      '/conversations',
      '/notifications',
      '/admin',
      '/moderation',
      '/feedback',
    ]);
  });

  it('createApp constructs an Express app handler without binding sockets', () => {
    const app = createApp();
    expect(typeof app).toBe('function');
  });
});
