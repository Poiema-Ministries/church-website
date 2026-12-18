// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { render, screen } from '@testing-library/react';

import ContactUsForm from '@/app/contact-us/contact-us-form';

describe('Contact Us form', () => {
  it('shows the church address and Sunday service times', () => {
    render(<ContactUsForm />);

    expect(
      screen.getByText('45-60 211th St, Bayside, NY 11361'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Sunday Services: 9:30AM and 11:30AM'),
    ).toBeInTheDocument();
  });
});
