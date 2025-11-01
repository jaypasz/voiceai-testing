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
    const days = parseInt(searchParams.get('days') || '30');

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const testCalls = await prisma.testCall.findMany({
      where: {
        userId: user.id,
        createdAt: { gte: startDate },
      },
      include: {
        callResult: true,
      },
    });

    const totalCalls = testCalls.length;
    const completedCalls = testCalls.filter(call => call.status === 'COMPLETED').length;
    const failedCalls = testCalls.filter(call => call.status === 'FAILED').length;
    const inProgressCalls = testCalls.filter(call => call.status === 'IN_PROGRESS').length;

    const successfulCalls = testCalls.filter(
      call => call.callResult?.success === true
    ).length;

    const avgDuration = testCalls
      .filter(call => call.duration)
      .reduce((sum, call) => sum + (call.duration || 0), 0) / (completedCalls || 1);

    const avgResponseTime = testCalls
      .filter(call => call.callResult?.aiResponseTime)
      .reduce((sum, call) => sum + (call.callResult?.aiResponseTime || 0), 0) / (completedCalls || 1);

    return NextResponse.json({
      totalCalls,
      completedCalls,
      failedCalls,
      inProgressCalls,
      successRate: totalCalls > 0 ? (successfulCalls / totalCalls) * 100 : 0,
      avgDuration: Math.round(avgDuration),
      avgResponseTime: Math.round(avgResponseTime),
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
