// Copyright 2025 Poiema Ministries. All Rights Reserved.

import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Plan Your Visit',
  description:
    'Visit Poiema Ministries in Bayside, NY. Sunday services at 9:30 AM and 11:30 AM, 45-60 211th Street, Bayside, NY 11361.',
  openGraph: {
    title: 'Plan Your Visit | Poiema Ministries',
    description:
      'Sunday services at 9:30 AM and 11:30 AM in Bayside, NY. See what to expect and plan your first visit.',
  },
};

const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=45-60+211th+Street+Bayside+NY+11361';

export default function PlanYourVisit() {
  return (
    <div className='flex flex-col items-center w-full px-5 pb-16'>
      <h1 className='text-4xl sm:text-5xl font-bold text-center'>
        Plan Your Visit
      </h1>
      <p className='mt-4 text-lg sm:text-xl text-center max-w-2xl leading-relaxed'>
        We would love to meet you this Sunday.
      </p>

      <section className='mt-10 w-full max-w-2xl text-center'>
        <h2 className='text-2xl sm:text-3xl font-bold'>When</h2>
        <p className='mt-3 text-xl sm:text-2xl font-semibold leading-relaxed'>
          Sundays
          <br />
          9:30 AM &amp; 11:30 AM
        </p>
        <p className='mt-3 text-base sm:text-lg leading-relaxed'>
          Friday prayer worship: 8:00 PM
          <br />
          Bible study: Wednesdays at 7:45 PM, hybrid
        </p>
      </section>

      <section className='mt-10 w-full max-w-2xl text-center'>
        <h2 className='text-2xl sm:text-3xl font-bold'>Where</h2>
        <a
          href={MAPS_URL}
          target='_blank'
          rel='noopener noreferrer'
          className='mt-3 inline-block text-lg sm:text-xl underline underline-offset-4 leading-relaxed'
        >
          45-60 211th Street
          <br />
          Bayside, NY 11361
        </a>
        <p className='mt-2 text-base sm:text-lg'>Tap the address for directions.</p>
      </section>

      <section className='mt-10 w-full max-w-2xl text-center'>
        <h2 className='text-2xl sm:text-3xl font-bold'>What to expect</h2>
        <p className='mt-3 text-base sm:text-lg leading-relaxed'>
          Praise, prayer, Scripture reading, and a sermon from Pastor Sam.
          <br />
          See this Sunday&apos;s order of service before you come.
        </p>
        <Link
          href='/bulletins'
          className='mt-5 inline-block px-6 py-3 min-h-[44px] border border-primary-black rounded-md text-base sm:text-lg font-semibold'
        >
          This Sunday&apos;s Bulletin
        </Link>
      </section>

      <section className='mt-10 w-full max-w-2xl text-center'>
        <h2 className='text-2xl sm:text-3xl font-bold'>Questions?</h2>
        <p className='mt-3 text-base sm:text-lg leading-relaxed'>
          Send us a message and we will get back to you.
        </p>
        <Link
          href='/contact-us'
          className='mt-5 inline-block px-6 py-3 min-h-[44px] bg-primary-black text-white rounded-md text-base sm:text-lg font-semibold'
        >
          Contact Us
        </Link>
      </section>
    </div>
  );
}
