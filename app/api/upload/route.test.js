import { beforeEach, expect, mock, test } from 'bun:test';

let authenticated = false;
let completionCalls = 0;
mock.module('@kinde-oss/kinde-auth-nextjs/server', () => ({
  getKindeServerSession: () => ({ isAuthenticated: async () => authenticated }),
}));
mock.module('@vercel/blob/client', () => ({
  handleUpload: async ({ body, onBeforeGenerateToken, onUploadCompleted }) => {
    if (body.type === 'blob.generate-client-token') return onBeforeGenerateToken();
    if (body.type === 'blob.upload-completed') {
      completionCalls++;
      await onUploadCompleted();
      return { response: 'ok' };
    }
    throw new Error('Internal SDK error');
  },
}));
const { POST } = await import('./route');
const request = (body) =>
  new Request('http://localhost/api/upload', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });
beforeEach(() => {
  authenticated = false;
  completionCalls = 0;
});

test('anonymous clients cannot obtain upload tokens', async () => {
  expect((await POST(request({ type: 'blob.generate-client-token' }))).status).toBe(400);
});
test('authenticated clients receive image and size restrictions', async () => {
  authenticated = true;
  const response = await POST(request({ type: 'blob.generate-client-token' }));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    allowedContentTypes: ['image/*'],
    maximumSizeInBytes: 50 * 1024 * 1024,
  });
});
test('completion callbacks reach the SDK without requiring a user session', async () => {
  expect((await POST(request({ type: 'blob.upload-completed' }))).status).toBe(200);
  expect(completionCalls).toBe(1);
});
test('malformed JSON returns a controlled error', async () => {
  const response = await POST(
    new Request('http://localhost/api/upload', { method: 'POST', body: '{' }),
  );
  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: 'Upload request rejected' });
});
test('SDK errors do not expose internal details', async () => {
  expect(await (await POST(request({ type: 'invalid' }))).json()).toEqual({
    error: 'Upload request rejected',
  });
});
