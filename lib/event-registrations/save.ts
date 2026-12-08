// Copyright 2026 Poiema Ministries. All Rights Reserved.

import 'server-only';

import { getServerSanityClient } from '@/sanity/lib/serverClient';

import { buildEventRegistrationDocument } from './registration';

export async function saveEventRegistration(input: {
  eventId: string;
  eventTitle: string;
  fields: Record<string, string>;
  submittedAt?: string;
}): Promise<void> {
  const client = getServerSanityClient();
  await client.create(
    buildEventRegistrationDocument({
      eventId: input.eventId,
      eventTitle: input.eventTitle,
      fields: input.fields,
      submittedAt: input.submittedAt ?? new Date().toISOString(),
    }),
  );
}
