// Copyright 2026 Poiema Ministries. All Rights Reserved.

import { linkifyText } from '@/app/bulletins/linkify-text';

describe('linkifyText', () => {
  it('returns plain text when there is no url', () => {
    expect(
      linkifyText('Join us after service in the fellowship hall.'),
    ).toEqual([
      {
        type: 'text',
        value: 'Join us after service in the fellowship hall.',
      },
    ]);
  });

  it('turns an internal url into a same-site path', () => {
    expect(
      linkifyText(
        'Sign up at https://poiemaministries.org/upcoming-events?ref=bulletin#form.',
      ),
    ).toEqual([
      { type: 'text', value: 'Sign up at ' },
      {
        type: 'link',
        label: 'https://poiemaministries.org/upcoming-events?ref=bulletin#form',
        href: '/upcoming-events?ref=bulletin#form',
        external: false,
      },
      { type: 'text', value: '.' },
    ]);
  });

  it('recognizes www and bare site addresses', () => {
    expect(
      linkifyText(
        'See www.poiemaministries.org/sermons and poiemaministries.org/bulletins',
      ),
    ).toEqual([
      { type: 'text', value: 'See ' },
      {
        type: 'link',
        label: 'www.poiemaministries.org/sermons',
        href: '/sermons',
        external: false,
      },
      { type: 'text', value: ' and ' },
      {
        type: 'link',
        label: 'poiemaministries.org/bulletins',
        href: '/bulletins',
        external: false,
      },
    ]);
  });

  it('treats the .com site as internal', () => {
    expect(
      linkifyText(
        'Please sign up here: https://poiemaministries.com/upcoming-events/2027-winter-retreat',
      ),
    ).toEqual([
      { type: 'text', value: 'Please sign up here: ' },
      {
        type: 'link',
        label:
          'https://poiemaministries.com/upcoming-events/2027-winter-retreat',
        href: '/upcoming-events/2027-winter-retreat',
        external: false,
      },
    ]);
  });

  it('keeps external urls absolute and marks them external', () => {
    expect(linkifyText('Watch https://www.youtube.com/watch?v=abc123')).toEqual(
      [
        { type: 'text', value: 'Watch ' },
        {
          type: 'link',
          label: 'https://www.youtube.com/watch?v=abc123',
          href: 'https://www.youtube.com/watch?v=abc123',
          external: true,
        },
      ],
    );
  });

  it('keeps a closing parenthesis that belongs to the url', () => {
    expect(
      linkifyText('Read https://en.wikipedia.org/wiki/Bible_(Christianity).'),
    ).toEqual([
      { type: 'text', value: 'Read ' },
      {
        type: 'link',
        label: 'https://en.wikipedia.org/wiki/Bible_(Christianity)',
        href: 'https://en.wikipedia.org/wiki/Bible_(Christianity)',
        external: true,
      },
      { type: 'text', value: '.' },
    ]);
  });

  it('drops a parenthesis that only wraps the url', () => {
    const segments = linkifyText('(https://poiemaministries.org/services)');
    expect(segments).toEqual([
      { type: 'text', value: '(' },
      {
        type: 'link',
        label: 'https://poiemaministries.org/services',
        href: '/services',
        external: false,
      },
      { type: 'text', value: ')' },
    ]);
  });

  it('does not link schemes other than http and https', () => {
    expect(
      linkifyText('Ignore javascript:alert(1) and data:text/html,hi'),
    ).toEqual([
      {
        type: 'text',
        value: 'Ignore javascript:alert(1) and data:text/html,hi',
      },
    ]);
  });

  it('does not link urls that include a username or password', () => {
    expect(
      linkifyText('Ignore https://user:pass@poiemaministries.org/sermons'),
    ).toEqual([
      {
        type: 'text',
        value: 'Ignore https://user:pass@poiemaministries.org/sermons',
      },
    ]);
  });

  it('does not treat a lookalike host as our site', () => {
    expect(linkifyText('See poiemaministries.com.evil.com later')).toEqual([
      { type: 'text', value: 'See poiemaministries.com.evil.com later' },
    ]);
  });

  it('still links our domain at the end of a sentence', () => {
    expect(linkifyText('Visit poiemaministries.com.')).toEqual([
      { type: 'text', value: 'Visit ' },
      {
        type: 'link',
        label: 'poiemaministries.com',
        href: '/',
        external: false,
      },
      { type: 'text', value: '.' },
    ]);
  });

  it('does not link an email address on our domain', () => {
    expect(linkifyText('Email info@poiemaministries.org for help')).toEqual([
      { type: 'text', value: 'Email info@poiemaministries.org for help' },
    ]);
  });

  it('preserves line breaks around a url', () => {
    expect(
      linkifyText('Line one\nhttps://poiemaministries.org\nLine three'),
    ).toEqual([
      { type: 'text', value: 'Line one\n' },
      {
        type: 'link',
        label: 'https://poiemaministries.org',
        href: '/',
        external: false,
      },
      { type: 'text', value: '\nLine three' },
    ]);
  });
});
