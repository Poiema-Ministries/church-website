// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { render, screen } from '@testing-library/react';

import HomeClient from '@/app/home-client';

describe('HomeClient', () => {
  it('shows service times, address, and next steps in the hero', () => {
    render(<HomeClient coreValues={[]} />);

    expect(screen.getAllByText(/Sundays/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/9:30 AM & 11:30 AM/).length).toBeGreaterThan(0);
    expect(
      screen.getByRole('link', {
        name: '45-60 211th Street, Bayside, NY 11361',
      }),
    ).toHaveAttribute('href', expect.stringContaining('google.com/maps'));
    screen
      .getAllByRole('link', { name: 'Plan Your Visit' })
      .forEach((link) =>
        expect(link).toHaveAttribute('href', '/plan-your-visit'),
      );
    expect(
      screen.getByRole('link', { name: "This Sunday's Bulletin" }),
    ).toHaveAttribute('href', '/bulletins');
  });

});
