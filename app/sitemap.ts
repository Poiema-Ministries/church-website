// Copyright 2025 Poiema Ministries. All Rights Reserved.

import { MetadataRoute } from 'next';
import { client } from '@/sanity/lib/client';
import { isBibleStudyPublic } from '@/lib/bible-study/visibility';
import { retreatEnabledQuery } from '@/sanity/lib/queries';
import {
  SANITY_RETREAT_REVALIDATE_SECONDS,
  SANITY_TAGS,
} from '@/sanity/lib/cache';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://poiemaministries.org';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteUrl}/plan-your-visit`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/core-values`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/sermons`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/teams`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/past-events`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/upcoming-events`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/bulletins`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/services`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${siteUrl}/theology`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${siteUrl}/offering`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${siteUrl}/contact-us`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${siteUrl}/new-members`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${siteUrl}/prayer-requests`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  const retreat = await client
    .withConfig({ useCdn: false })
    .fetch<{ isEnabled?: boolean } | null>(
      retreatEnabledQuery,
      {},
      {
        next: {
          revalidate: SANITY_RETREAT_REVALIDATE_SECONDS,
          tags: [SANITY_TAGS.retreat, SANITY_TAGS.all],
        },
      },
    );

  if (await isBibleStudyPublic()) {
    staticPages.push({
      url: `${siteUrl}/bible-study`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }

  if (retreat?.isEnabled) {
    staticPages.push({
      url: `${siteUrl}/retreat`,
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 0.9,
    });
  }

  return staticPages;
}
