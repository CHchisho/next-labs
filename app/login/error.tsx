'use client';

import {useEffect} from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & {digest?: string};
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex flex-col items-center justify-center p-8">
      <h1 className="mb-4 text-2xl font-bold text-red-600">Login error</h1>
      <p className="mb-4 text-gray-700">
        An error occurred while logging in. Please check your username and
        password and try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded bg-blue-500 px-4 py-2 font-bold text-white hover:bg-blue-700 focus:outline-none focus:shadow-outline"
      >
        Try again
      </button>
    </section>
  );
}
