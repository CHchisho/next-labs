import {requireAuth} from '@/lib/authActions';
import MediaForm from '@/components/MediaForm';

const Page = async () => {
  await requireAuth();

  return (
    <main>
      <h1 className="text-4xl font-bold">Upload</h1>
      <MediaForm />
    </main>
  );
};

export default Page;
