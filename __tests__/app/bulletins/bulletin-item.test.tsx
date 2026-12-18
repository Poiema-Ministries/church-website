// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { render, screen } from '@testing-library/react';
import BulletinItem from '@/app/bulletins/bulletin-item';

describe('BulletinItem', () => {
  it('centers the title so long titles wrap neatly on mobile', () => {
    render(
      <BulletinItem
        bulletin={{
          id: 1,
          title: 'Sunday, December 20, 2026 — Christmas Sunday',
          description: '1st Service 9:30 AM',
        }}
      />,
    );

    expect(
      screen.getByText('Sunday, December 20, 2026 — Christmas Sunday'),
    ).toHaveClass('text-center');
  });
});
