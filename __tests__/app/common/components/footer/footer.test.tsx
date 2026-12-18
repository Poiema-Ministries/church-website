// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { render, screen } from '@testing-library/react';

import Footer from '@/app/common/components/footer/footer';

describe('Footer', () => {
  it('shows a copyright line with the current year', () => {
    render(<Footer />);

    expect(
      screen.getByText(
        new RegExp(
          `© ${new Date().getFullYear()} Poiema Ministries\\. All rights\\s+reserved\\.`,
        ),
      ),
    ).toBeInTheDocument();
  });
});
