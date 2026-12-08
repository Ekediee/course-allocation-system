import type { Metadata } from 'next';
import { ApiDocsClient } from '@/components/ApiDocs/ApiDocsClient';

export const metadata: Metadata = {
  title: 'API Documentation | Babcock University Course Allocation System',
  description:
    'Public developer API documentation for fetching course allocation data from the Babcock University Course Allocation System.',
};

export default function ApiDocsPage() {
  return <ApiDocsClient />;
}
