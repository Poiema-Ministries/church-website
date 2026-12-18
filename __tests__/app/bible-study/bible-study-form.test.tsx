// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { render, screen } from '@testing-library/react';

import BibleStudyForm from '@/app/bible-study/bible-study-form';

describe('Bible Study form', () => {
  it('states the day, time, format, and address in the intro', () => {
    render(<BibleStudyForm />);

    expect(
      screen.getByText(/Wednesdays at 7:45 PM and is hybrid/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/45-60 211th St, Bayside, NY 11361/),
    ).toBeInTheDocument();
  });
});
