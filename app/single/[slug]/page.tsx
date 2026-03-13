import Image from 'next/image';
import Link from 'next/link';
import {fetchMediaById} from '@/models/mediaModel';

type PageProps = {
  params: {
    slug: string;
  };
};

const SingleMediaPage = async ({params}: PageProps) => {
  const id = Number(params.slug);
  const media = await fetchMediaById(id);

  const isImage = media.media_type.includes('image');

  return (
    <main className="flex flex-col p-8">
      <h1 className="mb-4 text-3xl font-bold">{media.title}</h1>
      <div className="mb-4">
        {isImage ? (
          <Image
            src={media.filename}
            alt={media.title}
            width={800}
            height={600}
            className="object-contain"
          />
        ) : (
          <video
            src={media.filename}
            controls
            className="max-w-full rounded border border-gray-300"
          />
        )}
      </div>
      <p className="mb-4">{media.description}</p>
      <Link
        href="/"
        className="inline-block text-blue-600 hover:text-blue-800 underline"
      >
        Back to list
      </Link>
    </main>
  );
};

export default SingleMediaPage;

