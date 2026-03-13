import {fetchData} from '@/lib/functions';
import {postMedia} from '@/models/mediaModel';
import {MediaItem, UploadResponse} from 'hybrid-types';
import {cookies} from 'next/headers';
import {NextRequest, NextResponse} from 'next/server';
import {getSession} from '@/lib/authActions';

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const cookieStore = cookies() as any;
        const token = cookieStore.get('session')?.value;
        if (!token) {
            return new NextResponse('Not authenticated', {status: 401});
        }

        const uploadServerUrl = process.env.UPLOAD_SERVER;
        if (!uploadServerUrl) {
            return new NextResponse('UPLOAD_SERVER not configured', {status: 500});
        }

        const uploadResult = await fetchData<UploadResponse>(
            `${uploadServerUrl}/upload`,
            {
                method: 'POST',
                body: formData,
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            },
        );

        if (!uploadResult || !uploadResult.data) {
            return new NextResponse('Error uploading media', {status: 500});
        }

        const title = formData.get('title') as string;
        const description = formData.get('description') as string;

        const {filename, filesize, media_type} = uploadResult.data as MediaItem;

        const session = await getSession();
        if (!session?.user_id) {
            return new NextResponse('Not authenticated', {status: 401});
        }

        const media: Omit<
            MediaItem,
            'media_id' | 'created_at' | 'thumbnail' | 'screenshots'
        > = {
            user_id: session.user_id,
            filename,
            filesize,
            media_type,
            title,
            description,
        };

        const postResult = await postMedia(media);

        if (!postResult) {
            return new NextResponse('Error adding media to database', { status: 500 });
        }

        const uploadResponse: UploadResponse = {
            message: 'Media added to database',
            data: postResult,
        };

        return new NextResponse(JSON.stringify(uploadResponse), {
            headers: { 'content-type': 'application/json' },
        });
    } catch (error) {
        console.error((error as Error).message, error);
        return new NextResponse((error as Error).message, { status: 500 });
    }
}