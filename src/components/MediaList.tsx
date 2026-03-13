import Image from 'next/image';
import Link from 'next/link';
import {fetchAllMedia} from '../models/mediaModel';
import {fetchTagsByMediaId} from '../models/tagModel';

const MediaList = async () => {
  const mediaList = await fetchAllMedia();

  const mediaWithTags = await Promise.all(
    mediaList.map(async (item) => {
      const tags = await fetchTagsByMediaId(item.media_id);
      return {...item, tags};
    }),
  );

  if (!mediaList) {
    return <p>No media found</p>;
  }

  return (
    <section className="flex flex-col p-8">
      <ul className="grid grid-cols-3 gap-4">
        {mediaWithTags.map((item, index) => (
          <li
            key={index}
            className="flex flex-col items-center border border-gray-300 p-4 shadow-lg rounded-md bg-white"
          >
            <h3 className="text-lg font-bold self-start">{item.title}</h3>
            <Link href={`/single/${item.media_id}`} className="mb-2">
              <Image
                src={item.thumbnail}
                alt={item.title}
                width={320}
                height={200}
                className="object-cover rounded"
              />
            </Link>
            <p>Description: {item.description}</p>
            <p>Date: {new Date(item.created_at).toLocaleDateString('fi-FI')}</p>
            {item.tags && item.tags.length > 0 && (
              <p>
                Tags:{' '}
                {item.tags.map((tag: {tag_name: string}) => tag.tag_name).join(', ')}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default MediaList;
