// Copyright 2026 Poiema Ministries. All Rights Reserved.

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Card, Flex, Spinner, Stack, Text } from '@sanity/ui';
import { useClient, type SanityDocument } from 'sanity';
import type { UserViewComponent } from 'sanity/structure';

import {
  draftDocumentId,
  parseStoredRegistrations,
  publishedDocumentId,
  registrationCsvFilename,
  registrationDisplayName,
  registrationsToCsv,
  type StoredRegistration,
} from '../../lib/event-registrations/registration';
import { apiVersion } from '../env';

const SIGNUPS_QUERY = `*[_type == "eventRegistration" && event._ref == $eventId] | order(submittedAt desc) {
  _id,
  submittedAt,
  answers[]{ label, value }
}`;

export const EventRegistrationsView: UserViewComponent = ({
  document,
  documentId,
}) => {
  const client = useClient({ apiVersion });
  const clientRef = useRef(client);
  useEffect(() => {
    clientRef.current = client;
  }, [client]);
  const eventId = publishedDocumentId(documentId);
  const [registrations, setRegistrations] = useState<StoredRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await clientRef.current.fetch(
        SIGNUPS_QUERY,
        { eventId },
        { perspective: 'raw' },
      );
      setRegistrations(parseStoredRegistrations(result));
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Signups could not be loaded.',
      );
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const download = () => {
    const csv = registrationsToCsv(
      registrations,
      fieldLabels(document.displayed),
    );
    const file = new File(
      [csv],
      registrationCsvFilename(eventTitle(document.displayed)),
      {
        type: 'text/csv;charset=utf-8',
      },
    );
    const url = URL.createObjectURL(file);
    const anchor = window.document.createElement('a');
    anchor.href = url;
    anchor.download = file.name;
    window.document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const remove = async (registrationId: string) => {
    setBusyId(registrationId);
    setError(null);
    try {
      await clientRef.current.delete(draftDocumentId(registrationId));
      setConfirmingId(null);
      setRegistrations((current) =>
        current.filter((registration) => registration.id !== registrationId),
      );
    } catch (removeError) {
      setError(
        removeError instanceof Error
          ? removeError.message
          : 'That signup could not be removed.',
      );
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <Flex align='center' gap={3} padding={4}>
        <Spinner muted />
        <Text muted>Loading signups…</Text>
      </Flex>
    );
  }

  const count = registrations.length;

  return (
    <Stack space={4} padding={4}>
      <Flex align='center' justify='space-between' gap={3}>
        <Stack space={3}>
          <Text size={2} weight='semibold'>
            {count} {count === 1 ? 'signup' : 'signups'}
          </Text>
          <Text size={1} muted>
            Each form submission is saved here. Download CSV opens in Excel and
            imports into Google Sheets.
          </Text>
        </Stack>
        <Button
          text='Download CSV'
          tone='primary'
          disabled={count === 0}
          onClick={download}
        />
      </Flex>

      {error && (
        <Card padding={3} radius={2} tone='critical'>
          <Text size={1}>{error}</Text>
        </Card>
      )}

      {count === 0 ? (
        <Text size={1} muted>
          No one has signed up yet.
        </Text>
      ) : (
        registrations.map((registration) => (
          <Card key={registration.id} padding={3} radius={2} border>
            <Stack space={3}>
              <Flex align='flex-start' justify='space-between' gap={3}>
                <Stack space={2}>
                  <Text weight='semibold'>
                    {registrationDisplayName(registration.answers)}
                  </Text>
                  <Text size={1} muted>
                    {formatSubmittedAt(registration.submittedAt)}
                  </Text>
                </Stack>
                {confirmingId === registration.id ? (
                  <Flex gap={2}>
                    <Button
                      text='Remove signup'
                      tone='critical'
                      disabled={busyId === registration.id}
                      onClick={() => void remove(registration.id)}
                    />
                    <Button
                      text='Cancel'
                      mode='ghost'
                      disabled={busyId === registration.id}
                      onClick={() => setConfirmingId(null)}
                    />
                  </Flex>
                ) : (
                  <Button
                    text='Remove'
                    mode='bleed'
                    tone='critical'
                    disabled={busyId !== null}
                    onClick={() => setConfirmingId(registration.id)}
                  />
                )}
              </Flex>
              <Stack space={2}>
                {registration.answers.map((answer) => (
                  <Text key={`${registration.id}-${answer.label}`} size={1}>
                    {answer.label}: {answer.value}
                  </Text>
                ))}
              </Stack>
            </Stack>
          </Card>
        ))
      )}
    </Stack>
  );
};

function eventTitle(displayed: Partial<SanityDocument>): string {
  const title = displayed.title;
  return typeof title === 'string' && title.trim() ? title : 'Upcoming event';
}

function fieldLabels(displayed: Partial<SanityDocument>): string[] {
  const fields = displayed.fields;
  if (!Array.isArray(fields)) return [];
  return fields.flatMap((field) => {
    if (!field || typeof field !== 'object') return [];
    const label = (field as { label?: unknown }).label;
    return typeof label === 'string' ? [label] : [];
  });
}

function formatSubmittedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || 'Unknown time';
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
