import { openai } from '@ai-sdk/openai';
import { stepCountIs, ToolLoopAgent, tool } from 'ai';
import { z } from 'zod/v4';
import { auditWcagButtons, checkEnvLeaks } from '../../packages/mcp-audit/src/audits';
import { validatePatchRequest } from '../../ex3/ex3-1/approvalGate';

const directoryInput = z.object({ dir: z.string().default('.') });

export const qaAgent = new ToolLoopAgent({
  model: openai('gpt-4.1'),
  instructions: 'Audit the local Lab 6 project. Report only findings returned by the audit tools. Never invent a verification result. Do not modify files.',
  stopWhen: stepCountIs(20),
  tools: {
    checkEnvLeaks: tool({
      description: 'Read-only scan for exposed credential patterns and unignored .env files.',
      inputSchema: directoryInput,
      execute: async ({ dir }) => checkEnvLeaks(dir),
    }),
    auditWcagButtons: tool({
      description: 'Read-only scan of interactive buttons and clickable divs in frontend source.',
      inputSchema: directoryInput,
      execute: async ({ dir }) => auditWcagButtons(dir),
    }),
    requestPatchApproval: tool({
      description: 'Request explicit human approval before any future source change. This tool only returns a review request and never writes files.',
      inputSchema: z.object({ target: z.string(), reason: z.string() }),
      needsApproval: true,
      execute: async (request) => {
        const checked = validatePatchRequest(request);
        if (!checked.safe) return { approval: 'denied', ...checked, note: 'A repository-relative target and a clear reason are required.' };
        return { approval: 'received', ...checked, note: 'No files were modified; apply changes only after the user reviews the proposed diff.' };
      },
    }),
  },
});
