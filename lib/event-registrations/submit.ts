// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { Resend } from 'resend';

import { generateUpcomingEventEmail } from '@/app/common/utils/email-templates';
import {
  isHoneypotFilled,
  isSubmissionTooFast,
  isSuspiciousMessage,
} from '@/lib/spam-validation';
import { client } from '@/sanity/lib/client';

import { saveEventRegistration } from './save';

function getResend(): Resend {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is not set');
  }
  return new Resend(process.env.RESEND_API_KEY);
}

const EVENT_QUERY = `*[_type == "upcomingEvent" && _id == $eventId][0] {
  title,
  registrationDeadline,
  fields[] {
    label,
    inputType,
    dropdownOptions,
    checkboxOptions
  }
}`;

interface EventFieldDefinition {
  label: string;
  inputType: 'text' | 'email' | 'phone' | 'textarea' | 'dropdown' | 'checkbox';
  dropdownOptions?: string[];
  checkboxOptions?: string[];
}

interface EventValidationData {
  title?: string;
  registrationDeadline?: string;
  fields?: EventFieldDefinition[];
}

export type RegistrationResult = {
  status: number;
  body: { success: true } | { error: string };
};

/**
 * Validates an upcoming-event form submission, stores it in Sanity, and
 * emails the church. A stored signup still counts as received when email
 * delivery fails, and the email still goes out when storage fails.
 */
export async function handleUpcomingEventRegistration(
  requestData: unknown,
): Promise<RegistrationResult> {
  try {
    if (!requestData || typeof requestData !== 'object') {
      return failure(400, 'Missing required fields');
    }

    const submission = requestData as Record<string, unknown>;

    if (isHoneypotFilled(submission)) {
      return failure(400, 'Invalid submission');
    }
    if (
      isSubmissionTooFast(
        typeof submission.formLoadedAt === 'number'
          ? submission.formLoadedAt
          : undefined,
      )
    ) {
      return failure(400, 'Invalid submission');
    }

    const { eventTitle, eventId, fields } = submission;

    if (
      typeof eventTitle !== 'string' ||
      typeof eventId !== 'string' ||
      !fields ||
      typeof fields !== 'object' ||
      Array.isArray(fields)
    ) {
      return failure(400, 'Missing required fields');
    }

    const event = await getEventForValidation(eventId);
    if (!event) {
      return failure(404, 'Event not found');
    }

    if (!isRegistrationOpen(event.registrationDeadline)) {
      return failure(403, 'Registration for this event has closed');
    }

    const fieldEntries = Object.entries(fields);
    if (fieldEntries.length === 0) {
      return failure(400, 'No form fields provided');
    }

    for (const [label, value] of fieldEntries) {
      if (value == null || String(value).trim().length === 0) {
        return failure(400, `${label} is required`);
      }
    }

    const fieldDefsByLabel = new Map(
      (event.fields ?? []).map((field) => [field.label, field]),
    );

    for (const [label, value] of fieldEntries) {
      const stringValue = String(value);
      const definition = fieldDefsByLabel.get(label);

      if (!definition) {
        return failure(400, 'Invalid submission');
      }

      if (definition.inputType === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(stringValue.trim())) {
          return failure(400, 'Invalid submission');
        }
        continue;
      }

      if (definition.inputType === 'dropdown') {
        const allowed = definition.dropdownOptions ?? [];
        if (!allowed.includes(stringValue.trim())) {
          return failure(400, 'Invalid submission');
        }
        continue;
      }

      if (definition.inputType === 'checkbox') {
        const allowed = definition.checkboxOptions ?? [];
        const selected = stringValue
          .split(',')
          .map((option) => option.trim())
          .filter(Boolean);
        const allValid =
          selected.length > 0 &&
          selected.every((option) => allowed.includes(option));
        if (!allValid) {
          return failure(400, 'Invalid submission');
        }
        continue;
      }

      if (isSuspiciousMessage(stringValue)) {
        return failure(400, 'Invalid submission');
      }
    }

    const submittedFields = fieldsInFormOrder(
      event.fields,
      fields as Record<string, unknown>,
    );
    if (Object.keys(submittedFields).length === 0) {
      return failure(400, 'No form fields provided');
    }

    const titleForRecord = event.title?.trim() || eventTitle;

    let stored = false;
    try {
      await saveEventRegistration({
        eventId,
        eventTitle: titleForRecord,
        fields: submittedFields,
      });
      stored = true;
    } catch (saveError) {
      console.error('Event registration could not be saved.', saveError);
    }

    let emailed = false;
    try {
      const html = generateUpcomingEventEmail({
        eventTitle: titleForRecord,
        fields: submittedFields,
      });

      await getResend().emails.send({
        from: 'Poiema Ministries Website <onboarding@resend.dev>',
        to: 'info@poiemaministries.org',
        subject: `Event Registration: ${titleForRecord}`,
        html,
      });
      emailed = true;
    } catch (emailError) {
      console.error('Email error:', emailError);
    }

    if (!stored && !emailed) {
      return failure(500, 'Failed to send registration');
    }

    return { status: 200, body: { success: true } };
  } catch (error) {
    console.error('Upcoming event registration error:', error);
    return failure(500, 'Failed to send registration');
  }
}

async function getEventForValidation(
  eventId: string,
): Promise<EventValidationData | null> {
  return client.fetch(EVENT_QUERY, { eventId });
}

function isRegistrationOpen(registrationDeadline?: string): boolean {
  if (!registrationDeadline) {
    return false;
  }
  const deadlineEnd = new Date(registrationDeadline + 'T23:59:59');
  return new Date() <= deadlineEnd;
}

function fieldsInFormOrder(
  definitions: EventFieldDefinition[] | undefined,
  fields: Record<string, unknown>,
): Record<string, string> {
  const ordered: Record<string, string> = {};
  for (const definition of definitions ?? []) {
    const value = fields[definition.label];
    if (value == null || String(value).trim().length === 0) continue;
    ordered[definition.label] = String(value).trim();
  }
  return ordered;
}

function failure(status: number, error: string): RegistrationResult {
  return { status, body: { error } };
}
