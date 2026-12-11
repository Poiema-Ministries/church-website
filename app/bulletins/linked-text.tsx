// Copyright 2026 Poiema Ministries. All Rights Reserved.

import Link from 'next/link';
import { linkifyText } from './linkify-text';

const linkClassName =
  'underline underline-offset-2 break-all hover:text-primary-black/70';

export default function LinkedText({ text }: { text: string }) {
  return linkifyText(text).map((segment, index) => {
    if (segment.type === 'text') {
      return <span key={index}>{segment.value}</span>;
    }

    if (segment.external) {
      return (
        <a
          key={index}
          href={segment.href}
          target='_blank'
          rel='noopener noreferrer'
          className={linkClassName}
        >
          {segment.label}
        </a>
      );
    }

    return (
      <Link key={index} href={segment.href} className={linkClassName}>
        {segment.label}
      </Link>
    );
  });
}
