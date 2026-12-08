// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { defineField, defineType } from 'sanity';

import { registrationDisplayName } from '../../lib/event-registrations/registration';

export const eventRegistrationType = defineType({
  name: 'eventRegistration',
  title: 'Event Signup',
  type: 'document',
  description:
    'A response submitted through an upcoming event form. The website keeps these as unpublished drafts so they stay out of the public website API.',
  fields: [
    defineField({
      name: 'event',
      title: 'Event',
      type: 'reference',
      to: [{ type: 'upcomingEvent' }],
      weak: true,
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'eventTitle',
      title: 'Event Title',
      type: 'string',
      description: 'The event name at the time this person signed up.',
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'submittedAt',
      title: 'Submitted At',
      type: 'datetime',
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'answers',
      title: 'Answers',
      type: 'array',
      readOnly: true,
      of: [
        {
          type: 'object',
          name: 'registrationAnswer',
          title: 'Answer',
          fields: [
            defineField({
              name: 'label',
              title: 'Question',
              type: 'string',
              readOnly: true,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'value',
              title: 'Answer',
              type: 'text',
              readOnly: true,
            }),
          ],
        },
      ],
    }),
  ],
  preview: {
    select: {
      eventTitle: 'eventTitle',
      submittedAt: 'submittedAt',
      answers: 'answers',
    },
    prepare({ eventTitle, submittedAt, answers }) {
      const when = formatSubmittedAt(submittedAt);
      return {
        title: registrationDisplayName(Array.isArray(answers) ? answers : []),
        subtitle: [eventTitle, when].filter(Boolean).join(' · '),
      };
    },
  },
  orderings: [
    {
      title: 'Newest Signup',
      name: 'submittedAtDesc',
      by: [{ field: 'submittedAt', direction: 'desc' }],
    },
  ],
});

function formatSubmittedAt(value: unknown): string {
  if (typeof value !== 'string' || !value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
