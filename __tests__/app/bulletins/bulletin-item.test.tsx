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

  it('uses large, readable text for phone viewing during service', () => {
    render(
      <BulletinItem
        bulletin={{
          id: 2,
          title: 'Scripture Reading',
          description: 'Galatians 2:11-21',
        }}
      />,
    );

    expect(screen.getByText('Scripture Reading')).toHaveClass('text-lg');
    expect(screen.getByText('Galatians 2:11-21')).toHaveClass(
      'text-base',
      'leading-relaxed',
    );
  });
});
