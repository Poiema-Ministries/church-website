// Copyright 2026 Poiema Ministries. All Rights Reserved.

const mockSend = jest.fn();
const mockCreate = jest.fn();
const mockFetch = jest.fn();

jest.mock('server-only', () => ({}));

jest.mock('resend', () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: { send: (...args: unknown[]) => mockSend(...args) },
  })),
}));

jest.mock('@/sanity/lib/client', () => ({
  client: {
    fetch: (...args: unknown[]) => mockFetch(...args),
  },
}));

jest.mock('@/sanity/lib/serverClient', () => ({
  getServerSanityClient: () => ({
    create: (...args: unknown[]) => mockCreate(...args),
  }),
}));

import { handleUpcomingEventRegistration } from '@/lib/event-registrations/submit';

const event = {
  title: 'Youth Retreat',
  registrationDeadline: '2099-01-01',
  fields: [
    { label: 'First Name', inputType: 'text' },
    { label: 'Last Name', inputType: 'text' },
    {
      label: 'Room',
      inputType: 'dropdown',
      dropdownOptions: ['Single', 'Double'],
    },
  ],
};

function registrationRequest(
  fields: Record<string, string>,
  extra: Record<string, unknown> = {},
) {
  return {
    eventTitle: 'Client Title',
    eventId: 'event-1',
    fields,
    formLoadedAt: Date.now() - 10_000,
    ...extra,
  };
}

describe('upcoming event registration', () => {
  beforeEach(() => {
    mockSend.mockReset();
    mockCreate.mockReset();
    mockFetch.mockReset();
    mockSend.mockResolvedValue({ id: 'email-1' });
    mockCreate.mockResolvedValue({ _id: 'signup-1' });
    mockFetch.mockResolvedValue(event);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('saves the signup and still emails the church', async () => {
    const response = await handleUpcomingEventRegistration(
      registrationRequest({
        'First Name': 'Ada',
        'Last Name': 'Lovelace',
        Room: 'Double',
      }),
    );

    expect(response.status).toBe(200);
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockCreate.mock.calls[0][0]).toMatchObject({
      _type: 'eventRegistration',
      eventTitle: 'Youth Retreat',
      event: { _ref: 'event-1', _weak: true },
      answers: [
        expect.objectContaining({ label: 'First Name', value: 'Ada' }),
        expect.objectContaining({ label: 'Last Name', value: 'Lovelace' }),
        expect.objectContaining({ label: 'Room', value: 'Double' }),
      ],
    });
    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: 'Event Registration: Youth Retreat',
        to: 'info@poiemaministries.org',
      }),
    );
  });

  it('keeps the signup when the notification email fails', async () => {
    mockSend.mockRejectedValue(new Error('email down'));

    const response = await handleUpcomingEventRegistration(
      registrationRequest({
        'First Name': 'Ada',
        'Last Name': 'Lovelace',
        Room: 'Single',
      }),
    );

    expect(response.status).toBe(200);
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it('still sends the email when Sanity cannot store the signup', async () => {
    mockCreate.mockRejectedValue(new Error('sanity down'));

    const response = await handleUpcomingEventRegistration(
      registrationRequest({
        'First Name': 'Ada',
        'Last Name': 'Lovelace',
        Room: 'Single',
      }),
    );

    expect(response.status).toBe(200);
    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  it('returns an error when the signup cannot be saved or emailed', async () => {
    mockCreate.mockRejectedValue(new Error('sanity down'));
    mockSend.mockRejectedValue(new Error('email down'));

    const response = await handleUpcomingEventRegistration(
      registrationRequest({
        'First Name': 'Ada',
        'Last Name': 'Lovelace',
        Room: 'Single',
      }),
    );

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: 'Failed to send registration',
    });
  });

  it('does not store a signup after the deadline', async () => {
    mockFetch.mockResolvedValue({
      ...event,
      registrationDeadline: '2000-01-01',
    });

    const response = await handleUpcomingEventRegistration(
      registrationRequest({
        'First Name': 'Ada',
        'Last Name': 'Lovelace',
        Room: 'Single',
      }),
    );

    expect(response.status).toBe(403);
    expect(mockCreate).not.toHaveBeenCalled();
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('does not store a signup that includes a question the form does not ask', async () => {
    const response = await handleUpcomingEventRegistration(
      registrationRequest({
        'First Name': 'Ada',
        'Last Name': 'Lovelace',
        Room: 'Single',
        Website: 'https://spam.example',
      }),
    );

    expect(response.status).toBe(400);
    expect(mockCreate).not.toHaveBeenCalled();
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('stores a valid email answer', async () => {
    mockFetch.mockResolvedValue({
      ...event,
      fields: [
        { label: 'Name', inputType: 'text' },
        { label: 'Email', inputType: 'email' },
      ],
    });

    const response = await handleUpcomingEventRegistration(
      registrationRequest({ Name: 'Ada', Email: 'ada@example.com' }),
    );

    expect(response.status).toBe(200);
    expect(mockCreate.mock.calls[0][0]).toMatchObject({
      answers: [
        expect.objectContaining({ label: 'Name', value: 'Ada' }),
        expect.objectContaining({ label: 'Email', value: 'ada@example.com' }),
      ],
    });
  });

  it('rejects an invalid email answer', async () => {
    mockFetch.mockResolvedValue({
      ...event,
      fields: [
        { label: 'Name', inputType: 'text' },
        { label: 'Email', inputType: 'email' },
      ],
    });

    const response = await handleUpcomingEventRegistration(
      registrationRequest({ Name: 'Ada', Email: 'not-an-email' }),
    );

    expect(response.status).toBe(400);
    expect(mockCreate).not.toHaveBeenCalled();
    expect(mockSend).not.toHaveBeenCalled();
  });
});
