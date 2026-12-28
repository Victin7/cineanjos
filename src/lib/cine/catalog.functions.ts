import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requestSchema } from './tmdb';
import { fetchCatalog } from './catalog.server';

export const catalog = createServerFn({ method: 'GET' })
  .inputValidator((input: z.input<typeof requestSchema>) => requestSchema.parse(input))
  .handler(async ({ data }) => fetchCatalog(data, process.env['TMDB_API_KEY']));
