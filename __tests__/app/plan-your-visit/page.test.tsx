// Copyright 2025 Poiema Ministries. All Rights Reserved.

import { render, screen } from '@testing-library/react';
import PlanYourVisit from '@/app/plan-your-visit/page';

describe('Plan Your Visit page', () => {
  it('shows service times, address directions, bulletin, and contact', () => {
    render(<PlanYourVisit />);

    expect(
      screen.getByRole('heading', { name: 'Plan Your Visit' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/9:30 AM & 11:30 AM/)).toBeInTheDocument();
    expect(screen.getByText(/45-60 211th Street/)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /This Sunday's Bulletin/ }),
    ).toHaveAttribute('href', '/bulletins');
    expect(screen.getByRole('link', { name: 'Contact Us' })).toHaveAttribute(
      'href',
      '/contact-us',
    );
  });
});
