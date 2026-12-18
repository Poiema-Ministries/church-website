// Copyright 2025 Poiema Ministries. All Rights Reserved.

import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { generatePrayerRequestEmail } from '@/app/common/utils/email-templates';
import {
  isHoneypotFilled,
  isSubmissionTooFast,
  isSuspiciousFullName,
  isSuspiciousMessage,
} from '@/lib/spam-validation';

function getResend(): Resend {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is not set');
  }
  return new Resend(process.env.RESEND_API_KEY);
}

export async function POST(req: Request) {
  try {
    const requestData = await req.json();
    const { name, prayerRequest } = requestData;

    if (!name || !prayerRequest) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 },
      );
    }

    // Spam checks
    if (isHoneypotFilled(requestData)) {
      return NextResponse.json(
        { error: 'Invalid submission' },
        { status: 400 },
      );
    }
    if (isSubmissionTooFast(requestData.formLoadedAt)) {
      return NextResponse.json(
        { error: 'Invalid submission' },
        { status: 400 },
      );
    }
    if (isSuspiciousFullName(name) || isSuspiciousMessage(prayerRequest)) {
      return NextResponse.json(
        { error: 'Invalid submission' },
        { status: 400 },
      );
    }

    const html = generatePrayerRequestEmail({
      name,
      prayerRequest,
    });

    await getResend().emails.send({
      from: 'Poiema Ministries Website <onboarding@resend.dev>',
      to: 'info@poiemaministries.org',
      subject: `New Prayer Request Submission: ${name}`,
      html,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Email error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to send email';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
