import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createClient } from '@/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const scenarioId = searchParams.get('scenarioId');

    const where: any = { userId: user.id };
    if (status) where.status = status;
    if (scenarioId) where.scenarioId = scenarioId;

    const testCalls = await prisma.testCall.findMany({
      where,
      include: {
        scenario: true,
        callResult: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(testCalls);
  } catch (error) {
    console.error('Error fetching test calls:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { phoneNumber, scenarioId, scheduledAt, aiConfig } = body;

    if (!phoneNumber || !scenarioId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const testCall = await prisma.testCall.create({
      data: {
        phoneNumber,
        scenarioId,
        userId: user.id,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        aiConfig: aiConfig || {},
      },
      include: {
        scenario: true,
      },
    });

    return NextResponse.json(testCall, { status: 201 });
  } catch (error) {
    console.error('Error creating test call:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
