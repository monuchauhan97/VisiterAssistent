import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-semibold text-gray-900">Welcome</h1>
      <p className="mt-2 text-gray-600">
        Next.js application with TypeScript, Tailwind CSS, Axios, and JWT auth.
      </p>
      <Link
        href="/login"
        className="mt-4 inline-block font-medium text-gray-700 hover:text-gray-900"
      >
        Owner Login →
      </Link>
    </main>
  );
}
