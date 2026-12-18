// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { render, screen } from '@testing-library/react';

import HomeClient from '@/app/home-client';

describe('HomeClient below hero', () => {
  it('shows Welcome and gallery, without Core Values or Service Times sections', () => {
    render(<HomeClient coreValues={[]} />);

    expect(screen.getByText('Welcome to Poiema Ministries')).toBeInTheDocument();
    expect(screen.queryByText('VALUES')).not.toBeInTheDocument();
    expect(screen.queryByText('Service Times')).not.toBeInTheDocument();
    expect(screen.queryByText('Visit Us')).not.toBeInTheDocument();
  });
});
