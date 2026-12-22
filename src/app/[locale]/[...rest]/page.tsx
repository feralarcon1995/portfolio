import { notFound } from 'next/navigation';

/**
 * Catch-all so any unknown path under a valid locale renders the branded 404 (`../not-found.tsx`)
 * inside the locale layout (fonts, navbar, cursor) with a real 404 status.
 */
export default function UnknownPage() {
  notFound();
}
