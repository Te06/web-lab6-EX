import { describe, expect, it } from 'vitest';
import { prependUnique } from '../ex0/ex0-2/feedState';
import { RegistrationSchema, SignInSchema } from '../ex0/ex0-1/credentials';
import { isAllowedMediaType, matchesImageSignature, MAX_MEDIA_BYTES } from '../ex1/ex1-1/uploadPolicy';
import type { Post } from '../src/types/post';
import { detectCredentialPatterns, detectWcagSourceIssues, toolResult } from '../packages/mcp-audit/src/audits';
import { validatePatchRequest } from '../ex3/ex3-1/approvalGate';

const sample: Post = {
  _id: 'post-1', authorUid: 'author-1', username: 'Sample', caption: 'Sample only', mediaUrl: null,
  createdAt: '2026-01-01T00:00:00.000Z', sample: true,
};

describe('Exercise 0.2 feed delta', () => {
  it('prepends a new post once and ignores duplicate IDs', () => {
    expect(prependUnique([sample], { ...sample, _id: 'post-2' }).map((post) => post._id)).toEqual(['post-2', 'post-1']);
    expect(prependUnique([sample], sample)).toEqual([sample]);
  });
});

describe('Exercise 0.1 credential schemas', () => {
  it('accepts valid sign-in input and rejects a malformed email', () => {
    expect(SignInSchema.safeParse({ email: 'student@example.test', password: 'password-123' }).success).toBe(true);
    expect(SignInSchema.safeParse({ email: 'not-an-email', password: 'password-123' }).success).toBe(false);
  });
  it('requires a display name for registration', () => {
    expect(RegistrationSchema.safeParse({ email: 'student@example.test', password: 'password-123', displayName: 'Lab Student' }).success).toBe(true);
    expect(RegistrationSchema.safeParse({ email: 'student@example.test', password: 'password-123', displayName: ' ' }).success).toBe(false);
  });
});

describe('Exercise 1 media policy', () => {
  it('restricts formats and upload size', () => {
    expect(isAllowedMediaType('image/png')).toBe(true);
    expect(isAllowedMediaType('application/octet-stream')).toBe(false);
    expect(MAX_MEDIA_BYTES).toBe(5 * 1024 * 1024);
  });
  it('checks PNG magic bytes before signing', async () => {
    const valid = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], 'proof.png', { type: 'image/png' });
    const invalid = new File([new Uint8Array([0, 1, 2, 3])], 'proof.png', { type: 'image/png' });
    await expect(matchesImageSignature(valid)).resolves.toBe(true);
    await expect(matchesImageSignature(invalid)).resolves.toBe(false);
  });
});

describe('Sprint 3 security audit', () => {
  it('flags an intentional private-key marker without returning its contents', async () => {
    const syntheticMarker = ['-----BEGIN ', 'PRIVATE KEY-----'].join('');
    const findings = detectCredentialPatterns(`fixture = "${syntheticMarker}"`);
    expect(findings).toContain('private-key');
    const result = await toolResult({ directory: 'fixture', issues: [{ file: 'fixture.ts', code: findings[0], message: 'A credential-shaped value was found; the value is withheld.' }] });
    expect(result.isError).toBe(true);
    expect(result.structuredContent.issues[0].code).toBe('private-key');
    expect(JSON.stringify(result)).not.toContain(syntheticMarker);
  });

  it('detects an unlabeled interactive control and accepts an accessible name', () => {
    expect(detectWcagSourceIssues('<button><svg /></button>', 'fixture.tsx').map((issue) => issue.code)).toContain('button-label-review');
    expect(detectWcagSourceIssues('<button aria-label="Close"><svg /></button>', 'fixture.tsx')).toEqual([]);
  });

  it('requires a repository-relative target and specific reason for patch approval', () => {
    expect(validatePatchRequest({ target: 'src/App.tsx', reason: 'Correct the button accessible name.' }).safe).toBe(true);
    expect(validatePatchRequest({ target: '..\\outside.ts', reason: 'Correct the button accessible name.' }).safe).toBe(false);
    expect(validatePatchRequest({ target: 'src/App.tsx', reason: 'fix it' }).safe).toBe(false);
  });
});
