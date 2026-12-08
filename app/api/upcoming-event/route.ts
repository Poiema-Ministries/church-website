// Copyright 2025 Poiema Ministries. All Rights Reserved.

import { NextResponse } from 'next/server';

import { handleUpcomingEventRegistration } from '@/lib/event-registrations/submit';

export async function POST(req: Request) {
  try {
    const requestData = await req.json();
    const result = await handleUpcomingEventRegistration(requestData);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Upcoming event registration error:', error);
    return NextResponse.json(
      { error: 'Failed to send registration' },
      { status: 500 },
    );
  }
}
