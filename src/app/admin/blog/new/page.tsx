import BlogEditor from '../BlogEditor';

// Private, database-backed route: never prerender at build time.
export const dynamic = 'force-dynamic';


export default function NewBlogPostPage() {
  return <BlogEditor />;
}
