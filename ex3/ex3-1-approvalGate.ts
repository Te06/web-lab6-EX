export type PatchRequest = { target: string; reason: string };

export function validatePatchRequest({ target, reason }: PatchRequest) {
  const path = target.trim();
  const segments = path.split(/[\\/]+/);
  const safeTarget = Boolean(path)
    && !/^(?:[a-z]:|[\\/])/.test(path)
    && segments.every((segment) => segment !== '..' && segment !== '.');
  const clearReason = reason.trim().length >= 20;
  return { safe: safeTarget && clearReason, target: path, reason: reason.trim() };
}
