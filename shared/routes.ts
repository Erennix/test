import { z } from 'zod';
import { insertConfessionSchema, insertVideoSchema, videoSchema, confessionSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  videos: {
    list: {
      method: 'GET' as const,
      path: '/api/videos',
      responses: {
        200: z.array(videoSchema),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/videos',
      // Input is FormData (file + title), so we don't strictly validate body JSON here
      // but we use the schema for the non-file parts
      responses: {
        201: videoSchema,
        401: errorSchemas.unauthorized,
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/videos/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  confessions: {
    list: {
      method: 'GET' as const,
      path: '/api/confessions',
      responses: {
        200: z.array(confessionSchema),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/confessions',
      input: insertConfessionSchema,
      responses: {
        201: confessionSchema,
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/confessions/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    reply: {
      method: 'POST' as const,
      path: '/api/confessions/:id/replies',
      input: z.object({ content: z.string().min(1).max(300) }),
      responses: {
        201: confessionSchema,
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },
  settings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings',
      responses: {
        200: z.object({ confessionExpiryHours: z.number(), replyExpiryHours: z.number() }),
      },
    },
    update: {
      method: 'POST' as const,
      path: '/api/settings',
      input: z.object({ confessionExpiryHours: z.number(), replyExpiryHours: z.number() }),
      responses: {
        200: z.object({ confessionExpiryHours: z.number(), replyExpiryHours: z.number() }),
        401: errorSchemas.unauthorized,
      },
    },
  },
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login',
      input: z.object({ password: z.string() }),
      responses: {
        200: z.object({ success: z.boolean() }),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout',
      responses: {
        200: z.void(),
      },
    },
    check: {
      method: 'GET' as const,
      path: '/api/user',
      responses: {
        200: z.object({ isAdmin: z.boolean() }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
