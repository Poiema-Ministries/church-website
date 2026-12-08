// Copyright 2026 Poiema Ministries. All Rights Reserved.

import {
  buildEventRegistrationDocument,
  parseStoredRegistrations,
  draftDocumentId,
  publishedDocumentId,
  registrationCsvFilename,
  registrationDisplayName,
  registrationsToCsv,
} from '@/lib/event-registrations/registration';

describe('event registration records', () => {
  const answers = [
    { label: 'First Name', value: 'Ada' },
    { label: 'Last Name', value: 'Lovelace' },
    { label: 'Email', value: 'ada@example.com' },
    { label: 'Phone', value: '+15551212' },
  ];

  it('names a signup from the first and last name fields', () => {
    expect(registrationDisplayName(answers)).toBe('Ada Lovelace');
  });

  it('falls back to an email, then a generic label', () => {
    expect(
      registrationDisplayName([
        { label: 'Email Address', value: 'ada@example.com' },
      ]),
    ).toBe('ada@example.com');
    expect(registrationDisplayName([{ label: 'Notes', value: 'Hello' }])).toBe(
      'Signup',
    );
  });

  it('keeps a signup id pointed at its draft', () => {
    expect(draftDocumentId('signup-1')).toBe('drafts.signup-1');
    expect(draftDocumentId('drafts.signup-1')).toBe('drafts.signup-1');
  });

  it('points draft and version ids at the published event', () => {
    expect(publishedDocumentId('drafts.event-1')).toBe('event-1');
    expect(publishedDocumentId('versions.summer.event-1')).toBe('event-1');
    expect(publishedDocumentId('event-1')).toBe('event-1');
  });

  it('builds a weak reference the website can create without blocking event deletion', () => {
    const document = buildEventRegistrationDocument({
      eventId: 'drafts.event-1',
      eventTitle: ' Youth Retreat ',
      fields: { 'First Name': 'Ada', 'Last Name': 'Lovelace' },
      submittedAt: '2026-12-04T18:00:00.000Z',
      createId: () => 'signup-1',
      createKey: () => 'answer-key',
    });

    expect(document).toMatchObject({
      _id: 'drafts.signup-1',
      _type: 'eventRegistration',
      event: { _type: 'reference', _ref: 'event-1', _weak: true },
      eventTitle: 'Youth Retreat',
      submittedAt: '2026-12-04T18:00:00.000Z',
    });
    expect(document.answers).toEqual([
      {
        _type: 'registrationAnswer',
        _key: 'answer-key',
        label: 'First Name',
        value: 'Ada',
      },
      {
        _type: 'registrationAnswer',
        _key: 'answer-key',
        label: 'Last Name',
        value: 'Lovelace',
      },
    ]);
  });

  it('keeps the form field order and escapes spreadsheet cells', () => {
    const csv = registrationsToCsv(
      [
        {
          id: 'signup-1',
          submittedAt: '2026-12-04T18:00:00.000Z',
          answers: [
            { label: 'First Name', value: 'Ada' },
            { label: 'Notes', value: 'Says "hello",\nand more' },
            { label: 'Old Question', value: '=1+1' },
          ],
        },
      ],
      ['First Name', 'Notes', 'Phone'],
    );

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv.replace(/^\uFEFF/, '')).toBe(
      [
        'Submitted At,First Name,Notes,Phone,Old Question',
        '2026-12-04T18:00:00.000Z,Ada,"Says ""hello"",\nand more",,\'=1+1',
      ].join('\r\n'),
    );
  });

  it('leaves phone numbers that start with a plus sign unchanged', () => {
    const csv = registrationsToCsv(
      [
        {
          id: 'signup-1',
          submittedAt: '2026-12-04T18:00:00.000Z',
          answers: [{ label: 'Phone', value: '+15551212' }],
        },
      ],
      ['Phone'],
    );

    expect(csv).toContain('+15551212');
    expect(csv).not.toContain("'+15551212");
  });

  it('names the file from the event title and the download date', () => {
    expect(
      registrationCsvFilename(
        'Youth Retreat!',
        new Date('2026-12-04T18:00:00.000Z'),
      ),
    ).toBe('youth-retreat-signups-2026-12-04.csv');
  });

  it('drops malformed signup rows', () => {
    expect(
      parseStoredRegistrations([
        {
          _id: 'signup-1',
          submittedAt: '2026-12-04T18:00:00.000Z',
          answers: [{ label: 'First Name', value: 'Ada' }, { label: ' ' }],
        },
        { submittedAt: 'missing id' },
        null,
      ]),
    ).toEqual([
      {
        id: 'signup-1',
        submittedAt: '2026-12-04T18:00:00.000Z',
        answers: [{ label: 'First Name', value: 'Ada' }],
      },
    ]);
  });
});
