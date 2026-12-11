// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { render, screen } from '@testing-library/react';
import AnnouncementItem from '@/app/bulletins/announcement-item';

jest.mock('../../../sanity/lib/image', () => ({
  urlFor: jest.fn(),
}));

describe('AnnouncementItem', () => {
  it('renders a site url as a same-tab link', () => {
    render(
      <AnnouncementItem
        displayNumber={1}
        announcement={{
          id: 1,
          title: 'Picnic',
          description:
            'Sign up at https://poiemaministries.org/upcoming-events.',
        }}
      />,
    );

    const link = screen.getByRole('link', {
      name: 'https://poiemaministries.org/upcoming-events',
    });
    expect(link).toHaveAttribute('href', '/upcoming-events');
    expect(link).not.toHaveAttribute('target');
    expect(screen.getByText(/Sign up at/)).toBeInTheDocument();
  });

  it('opens an external url in a new tab without giving it the window', () => {
    render(
      <AnnouncementItem
        displayNumber={2}
        announcement={{
          id: 2,
          title: 'Video',
          description: 'Watch https://www.youtube.com/watch?v=abc123 today',
        }}
      />,
    );

    const link = screen.getByRole('link', {
      name: 'https://www.youtube.com/watch?v=abc123',
    });
    expect(link).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=abc123',
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('leaves non-url text, including script-looking text, unlinked', () => {
    render(
      <AnnouncementItem
        displayNumber={3}
        announcement={{
          id: 3,
          title: 'Note',
          description: 'Please read javascript:alert(1) as plain text',
        }}
      />,
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText(/javascript:alert\(1\)/)).toBeInTheDocument();
  });
});
