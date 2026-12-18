// Copyright 2025 Poiema Ministries. All Rights Reserved.

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

const GALLERY_IMAGES: string[] = [
  '/imgs/gallery-1.webp',
  '/imgs/gallery-2.webp',
  '/imgs/gallery-3.webp',
  '/imgs/gallery-4.webp',
  '/imgs/gallery-5.webp',
];

const DEFAULT_HERO_IMAGE = '/imgs/home-banner.jpg';

interface HomeClientProps {
  coreValues?: unknown[];
  heroImageSrc?: string;
  heroImagePosition?: string;
}

export default function HomeClient({
  heroImageSrc,
  heroImagePosition,
}: HomeClientProps) {
  const [isVisible] = useState<boolean>(true);

  return (
    <div className='relative w-full'>
      {/* Hero Section - starts at absolute top */}
      <div className='relative w-full h-screen min-h-[600px] flex items-center overflow-hidden -mt-[140px] pt-[140px]'>
        {/* Background Image - LCP element, optimized */}
        <Image
          src={heroImageSrc || DEFAULT_HERO_IMAGE}
          alt='Poiema Ministries'
          fill
          className='object-cover'
          style={{
            filter: 'grayscale(100%)',
            objectPosition: heroImagePosition || 'center',
          }}
          priority
          quality={85}
          sizes='100vw'
        />

        {/* Black Overlay */}
        <div className='absolute inset-0 bg-black/40 z-0'></div>

        {/* Content - positioned on the top left, centered on mobile */}
        <div className='relative z-20 w-full h-full flex items-start justify-center md:justify-start pt-10 sm:pt-16 md:pt-20 lg:pt-10'>
          <div className='w-full max-w-7xl md:max-w-none mx-auto md:mx-0 px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16'>
            <div
              className={`flex flex-col items-center md:items-start text-white transition-opacity duration-1000 ${
                isVisible ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {/* Definition */}
              <div className='flex flex-col gap-1 text-sm sm:text-base md:text-lg max-w-2xl leading-normal text-center md:text-left'>
                <p className='font-semibold text-lg sm:text-xl md:text-2xl leading-normal'>
                  poiema
                </p>
                <p className='italic leading-normal'>poy&apos;-eh-mah</p>
                <p className='font-semibold leading-normal'>
                  Greek word for workmanship or masterpiece
                </p>
                <div className='mt-1.5 space-y-0.5 leading-normal hidden sm:block'>
                  <p className='leading-normal'>I. that which has been made</p>
                  <p className='leading-normal'>II. a work</p>
                  <p className='md:ml-4 leading-normal'>
                    A. of the works of God as a creator
                  </p>
                </div>
              </div>

              {/* Service times, address, and next step - visible in the
                  first screen so visitors do not have to hunt for them */}
              <div className='mt-10 flex flex-col items-center md:items-start gap-3 text-center md:text-left w-full max-w-sm md:max-w-none'>
                <p className='text-2xl sm:text-3xl md:text-4xl font-bold leading-tight'>
                  Sundays
                  <br className='sm:hidden' /> 9:30 AM &amp; 11:30 AM
                </p>
                <a
                  href='https://www.google.com/maps/search/?api=1&query=45-60+211th+Street+Bayside+NY+11361'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-base sm:text-lg md:text-xl underline underline-offset-4'
                >
                  45-60 211th Street, Bayside, NY 11361
                </a>
                <div className='mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto'>
                  <Link
                    href='/plan-your-visit'
                    className='block text-center px-6 py-3 min-h-[44px] bg-white text-primary-black font-semibold rounded-md text-base sm:text-lg'
                  >
                    Plan Your Visit
                  </Link>
                  <Link
                    href='/bulletins'
                    className='block text-center px-6 py-3 min-h-[44px] border border-white text-white font-semibold rounded-md text-base sm:text-lg'
                  >
                    This Sunday&apos;s Bulletin
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Welcome Section */}
      <div className='flex flex-col items-center w-full bg-background px-6 py-10 sm:py-14'>
        <h2 className='text-2xl sm:text-3xl md:text-4xl font-bold text-primary-black text-center mb-4'>
          Welcome to Poiema Ministries
        </h2>
        <p className='text-base sm:text-lg text-primary-black leading-relaxed text-center max-w-2xl'>
          We&apos;re all about loving God wholeheartedly and serving everyone
          as Jesus came to serve us. We trust Jesus without compromise and
          strive to continually awaken and equip disciples of Christ wherever
          we go.
        </p>
      </div>

        {/* Images Section - Infinite sliding carousel */}
        <div className='w-full overflow-hidden pb-8 sm:pb-12 md:pb-16'>
          <div className='relative w-full overflow-hidden'>
            {/* Container for infinite sliding animation */}
            <div className='flex animate-infinite-slide gap-4 sm:gap-6 md:gap-8'>
              {/* First set of images */}
              {GALLERY_IMAGES.map((imageSrc, idx) => (
                <div
                  key={`gallery-1-${idx}`}
                  className='relative flex-shrink-0 w-[calc(100vw-2rem)] sm:w-[calc((100vw-6rem)/3)] md:w-[calc((100vw-8rem)/3)] lg:w-[calc((100vw-12rem)/3)]'
                >
                  <div className='relative w-full h-64 sm:h-auto sm:aspect-square md:h-96 overflow-hidden'>
                    <Image
                      src={imageSrc}
                      alt={`Poiema Ministries Gallery ${idx + 1}`}
                      fill
                      className='object-cover'
                      loading='lazy'
                      quality={90}
                      sizes='(max-width: 639px) 100vw, (max-width: 1920px) 576px, 33vw'
                    />
                  </div>
                </div>
              ))}
              {/* Duplicate set for seamless loop */}
              {GALLERY_IMAGES.map((imageSrc, idx) => (
                <div
                  key={`gallery-2-${idx}`}
                  aria-hidden='true'
                  className='relative flex-shrink-0 w-[calc(100vw-2rem)] sm:w-[calc((100vw-6rem)/3)] md:w-[calc((100vw-8rem)/3)] lg:w-[calc((100vw-12rem)/3)]'
                >
                  <div className='relative w-full h-64 sm:h-auto sm:aspect-square md:h-96 overflow-hidden'>
                    <Image
                      src={imageSrc}
                      alt=''
                      fill
                      className='object-cover'
                      loading='lazy'
                      quality={90}
                      sizes='(max-width: 639px) 100vw, (max-width: 1920px) 576px, 33vw'
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
    </div>
  );
}
