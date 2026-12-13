// Copyright 2025 Poiema Ministries. All Rights Reserved.

import { client } from './client';
import { SANITY_REVALIDATE_SECONDS, SANITY_TAGS } from './cache';
import { coreValuesQuery } from './queries';
import type { CoreValue } from '../../app/common/types/models';

interface SanityFetchOptions {
  tags?: string[];
  revalidate?: number;
}

/**
 * Fetches from Sanity with Next.js Data Cache (ISR) and cache tags
 * for on-demand revalidation via /api/revalidate.
 */
export async function sanityCachedFetch<T>(
  query: string,
  params?: Record<string, unknown>,
  options?: SanityFetchOptions,
): Promise<T> {
  return client.fetch(query, params ?? {}, {
    next: {
      revalidate: options?.revalidate ?? SANITY_REVALIDATE_SECONDS,
      tags: options?.tags ?? [SANITY_TAGS.all],
    },
  });
}

/**
 * Fetches the Core Values documents. Shared by the Home page and the
 * Core Values page so both always show the same, up-to-date content.
 */
export async function fetchCoreValues(): Promise<CoreValue[]> {
  return client.withConfig({ useCdn: false }).fetch<CoreValue[]>(
    coreValuesQuery,
    {},
    {
      next: {
        revalidate: 0,
        tags: [SANITY_TAGS.coreValue, SANITY_TAGS.all],
      },
    },
  );
}
