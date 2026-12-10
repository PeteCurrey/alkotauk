import BannerEditor from '../BannerEditor';

// Private, database-backed route: never prerender at build time.
export const dynamic = 'force-dynamic';

export default function NewBannerPage() { return <BannerEditor />; }
