// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { render, screen } from '@testing-library/react';

import HomeClient from '@/app/home-client';

describe('HomeClient', () => {
  it('caps the Core Values heading size so it cannot overflow its column', () => {
    render(<HomeClient coreValues={[]} />);

    expect(screen.getByRole('heading', { name: 'VALUES' })).toHaveClass(
      'lg:text-[clamp(3.75rem,8vw,8rem)]',
    );
  });

  it('hides the duplicate gallery set from assistive technology', () => {
    const { container } = render(<HomeClient coreValues={[]} />);

    expect(screen.getAllByAltText(/Poiema Ministries Gallery/)).toHaveLength(5);
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(5);
  });
});
