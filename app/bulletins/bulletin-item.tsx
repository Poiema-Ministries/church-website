// Copyright 2025 Poiema Ministries. All Rights Reserved.

import { Bulletin } from '../common/types/models';

interface BulletinItemProps {
  bulletin: Bulletin;
}

export default function BulletinItem({ bulletin }: BulletinItemProps) {
  return (
    <div className='flex flex-col items-center justify-center w-full max-w-2xl'>
      <span className='font-semibold text-center text-lg sm:text-xl leading-snug'>
        {bulletin.title}
      </span>
      <span className='font-medium whitespace-pre-line text-center text-base sm:text-lg leading-relaxed mt-1'>
        {bulletin.description}
      </span>
    </div>
  );
}
