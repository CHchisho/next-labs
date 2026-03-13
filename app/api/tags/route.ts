import {NextRequest, NextResponse} from 'next/server';
import {postTag} from '@/models/tagModel';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {tag_name, media_id} = body as {tag_name: string; media_id: number};

    if (!tag_name || !media_id) {
      return new NextResponse('tag_name and media_id are required', {
        status: 400,
      });
    }

    const result = await postTag(tag_name, media_id);

    return new NextResponse(JSON.stringify(result), {
      headers: {'content-type': 'application/json'},
    });
  } catch (error) {
    console.error((error as Error).message, error);
    return new NextResponse((error as Error).message, {status: 500});
  }
}

