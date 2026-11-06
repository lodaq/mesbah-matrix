import { getKindeServerSession } from '@kinde-oss/kinde-auth-nextjs/server';
import { type HandleUploadBody, handleUpload } from '@vercel/blob/client';
import { NextResponse } from 'next/server';

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = (await request.json()) as HandleUploadBody;
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        // Completion webhooks use Blob signatures; only token requests need a user session.
        const { isAuthenticated } = getKindeServerSession();
        if (!(await isAuthenticated())) throw new Error('Authentication required');
        return {
          allowedContentTypes: ['image/*'],
          maximumSizeInBytes: 50 * 1024 * 1024,
        };
      },
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(jsonResponse);
  } catch {
    return NextResponse.json({ error: 'Upload request rejected' }, { status: 400 });
  }
}
