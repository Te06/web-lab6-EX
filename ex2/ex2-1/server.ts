import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod/v4';
import { auditWcagButtons, checkEnvLeaks, toolResult } from '../../packages/mcp-audit/src/audits';

const issueSchema = z.object({ file: z.string(), code: z.string(), message: z.string() });
const resultSchema = z.object({ directory: z.string(), issues: z.array(issueSchema) });

export function createServer() {
  const server = new McpServer({ name: 'lab6-web-dev-audit', version: '1.0.0' });

  server.registerTool('check_env_leaks', {
    description: 'Scans repository source for credential-shaped strings and unignored environment files. Never returns secret values.',
    inputSchema: z.object({ dir: z.string().default('.') }),
    outputSchema: resultSchema,
    annotations: { readOnlyHint: true },
  }, async ({ dir }) => {
    try { return await toolResult(await checkEnvLeaks(dir)); }
    catch (error) { return { isError: true, content: [{ type: 'text', text: error instanceof Error ? error.message : 'Scan failed.' }] }; }
  });

  server.registerTool('audit_wcag_buttons', {
    description: 'Scans frontend components for clickable divs and controls that need an accessible-name review.',
    inputSchema: z.object({ dir: z.string().default('.') }),
    outputSchema: resultSchema,
    annotations: { readOnlyHint: true },
  }, async ({ dir }) => {
    try { return await toolResult(await auditWcagButtons(dir)); }
    catch (error) { return { isError: true, content: [{ type: 'text', text: error instanceof Error ? error.message : 'Audit failed.' }] }; }
  });

  return server;
}
