// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { render, screen } from '@testing-library/react';

import EventRegistrationForm from '@/app/upcoming-events/[slug]/event-registration-form';
import type { UpcomingEvent } from '@/app/common/types/models';

const event: UpcomingEvent = {
  _id: 'event-1',
  title: '2027 Winter Retreat',
  slug: { current: '2027-winter-retreat' },
  bannerImage: {},
  description: 'Sign up below.',
  eventDate: '2027-01-07',
  eventEndDate: '2027-01-09',
  registrationDeadline: '2026-12-20',
  fields: [
    { _key: 'name', label: 'Name', inputType: 'text' },
    { _key: 'email', label: 'Email', inputType: 'email' },
  ],
  order: 1,
};

describe('EventRegistrationForm', () => {
  it('renders an email field with email input type', () => {
    render(<EventRegistrationForm event={event} />);

    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
  });

  it('preserves line breaks in the event description', () => {
    render(
      <EventRegistrationForm
        event={{ ...event, description: 'Theme: Break Through\nFee: $190' }}
      />
    );

    expect(screen.getByText(/Theme: Break Through/)).toHaveClass(
      'whitespace-pre-line'
    );
  });
});
