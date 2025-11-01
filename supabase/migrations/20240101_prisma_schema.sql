CREATE TYPE "CallStatus" AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'CANCELLED');

CREATE TABLE IF NOT EXISTS "users_prisma" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_prisma_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "test_scenarios" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "prompt" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_scenarios_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "test_calls" (
    "id" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "status" "CallStatus" NOT NULL DEFAULT 'SCHEDULED',
    "scheduledAt" TIMESTAMP(3),
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "duration" INTEGER,
    "recordingUrl" TEXT,
    "userId" TEXT NOT NULL,
    "scenarioId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "aiConfig" JSONB,

    CONSTRAINT "test_calls_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "call_results" (
    "id" TEXT NOT NULL,
    "testCallId" TEXT NOT NULL,
    "success" BOOLEAN NOT NULL,
    "transcription" TEXT,
    "sentiment" TEXT,
    "keyPhrases" TEXT[],
    "errorMessage" TEXT,
    "aiResponseTime" INTEGER,
    "conversationTurns" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "call_results_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_prisma_email_key" ON "users_prisma"("email");

CREATE INDEX IF NOT EXISTS "test_scenarios_userId_idx" ON "test_scenarios"("userId");

CREATE INDEX IF NOT EXISTS "test_calls_userId_idx" ON "test_calls"("userId");

CREATE INDEX IF NOT EXISTS "test_calls_scenarioId_idx" ON "test_calls"("scenarioId");

CREATE INDEX IF NOT EXISTS "test_calls_status_idx" ON "test_calls"("status");

CREATE INDEX IF NOT EXISTS "test_calls_scheduledAt_idx" ON "test_calls"("scheduledAt");

CREATE UNIQUE INDEX IF NOT EXISTS "call_results_testCallId_key" ON "call_results"("testCallId");

CREATE INDEX IF NOT EXISTS "call_results_testCallId_idx" ON "call_results"("testCallId");

ALTER TABLE "test_scenarios" ADD CONSTRAINT "test_scenarios_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users_prisma"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "test_calls" ADD CONSTRAINT "test_calls_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users_prisma"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "test_calls" ADD CONSTRAINT "test_calls_scenarioId_fkey" FOREIGN KEY ("scenarioId") REFERENCES "test_scenarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "call_results" ADD CONSTRAINT "call_results_testCallId_fkey" FOREIGN KEY ("testCallId") REFERENCES "test_calls"("id") ON DELETE CASCADE ON UPDATE CASCADE;

alter publication supabase_realtime add table test_calls;
alter publication supabase_realtime add table call_results;
