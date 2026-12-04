/**
 * A stand-in for src/config/dz in a test file that renders the app for a
 * config other than the run's own: the same module with `DZ` replaced by
 * the given config, checked and published as a build would hand it, and
 * `DZ_PREVIEW` set as that build would have it (any config but LSPC's is
 * a preview). Used inside `vi.mock`, which runs before the file's imports:
 *
 *   vi.mock('../src/config/dz', async (original) =>
 *     (await import('./support/dzMock')).mockedDz(await original(), (await import('./fixtures/dz/fourth.json')).default));
 */
export async function mockedDz<T extends object>(real: T, json: unknown, preview = true): Promise<T> {
  const { parseDzConfig } = await import('../../src/config/dz/shape');
  const { published } = await import('../../src/config/dz/published');
  return { ...real, DZ: published(parseDzConfig(json)), DZ_PREVIEW: preview };
}
