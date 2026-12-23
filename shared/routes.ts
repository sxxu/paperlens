import { z } from 'zod';
import { insertPaperSchema, papers, summaries } from './schema';

export const api = {
  papers: {
    list: {
      method: 'GET' as const,
      path: '/api/papers',
      input: z.object({
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof papers.$inferSelect & { summary?: typeof summaries.$inferSelect | null }>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/papers/:id',
      responses: {
        200: z.custom<typeof papers.$inferSelect & { summary: typeof summaries.$inferSelect | null }>(),
        404: z.object({ message: z.string() }),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/papers',
      input: insertPaperSchema,
      responses: {
        201: z.custom<typeof papers.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
    analyze: {
      method: 'POST' as const,
      path: '/api/papers/:id/analyze',
      responses: {
        200: z.object({ message: z.string() }),
        404: z.object({ message: z.string() }),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/papers/:id',
      responses: {
        204: z.void(),
        404: z.object({ message: z.string() }),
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
