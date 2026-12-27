import type { Metadata } from 'next';
import { NotFoundView } from '@/components/sections/NotFoundView';

export const metadata: Metadata = { title: 'העמוד לא נמצא', robots: { index: false } };

export default function NotFound() {
  return <NotFoundView />;
}
