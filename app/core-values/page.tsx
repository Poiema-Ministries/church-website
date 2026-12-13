// Copyright 2025 Poiema Ministries. All Rights Reserved.

import type { Metadata } from 'next';
import { CoreValue } from '../common/types/models';
import { fetchCoreValues } from '../../sanity/lib/fetch';

export const revalidate = 0;
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Core Values',
  description:
    'Discover the core values that guide Poiema Ministries. We are committed to loving God wholeheartedly, serving others as Jesus served us, and awakening and equipping disciples of Christ.',
  openGraph: {
    title: 'Core Values | Poiema Ministries',
    description:
      'Discover the core values that guide Poiema Ministries. We are committed to loving God wholeheartedly, serving others as Jesus served us, and awakening and equipping disciples of Christ.',
  },
};

export default async function CoreValues() {
  const coreValues: CoreValue[] = await fetchCoreValues();

  const renderCoreValues = () => {
    return coreValues.map(
      (value: CoreValue & { _id?: string }, index: number) => {
        const secondaryBackgroundColor = index % 2 === 0 && 'bg-secondary';
        return (
          <div
            key={value._id}
            className={`flex flex-col md:flex-row items-stretch w-full p-4 sm:p-5 md:p-7 gap-3 sm:gap-4 md:h-[275px] ${secondaryBackgroundColor}`}
          >
            <div className='flex flex-1 items-center md:items-center h-full md:self-stretch'>
              <div className='flex items-center w-full max-w-prose mx-auto md:max-w-xl md:mx-0'>
                <span className='text-3xl sm:text-4xl md:text-7xl font-bold mr-3 sm:mr-4'>
                  {index + 1}
                </span>
                <div className='flex-1 text-center md:text-left text-lg sm:text-xl md:text-2xl font-semibold'>
                  <span>{value.title}</span>
                </div>
              </div>
            </div>
            <div className='flex-1 flex items-center justify-center text-center md:text-left w-full max-w-prose mx-auto md:max-w-xl md:mx-0 h-full md:self-stretch'>
              <span className='text-xs sm:text-base lg:text-lg leading-relaxed'>
                {value.description}
              </span>
            </div>
          </div>
        );
      },
    );
  };
  return (
    <div className='flex flex-col min-h-screen w-full gap-4 sm:gap-5 md:gap-7'>
      <div className='flex flex-col items-center md:items-start w-full max-w-xl'>
        <h1 className='text-4xl font-bold text-center mt-10 px-4 md:ml-5'>
          Core Values
        </h1>
      </div>
      {renderCoreValues()}
    </div>
  );
}
