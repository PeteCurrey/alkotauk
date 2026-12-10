import PartEditor from '../PartEditor';

// Private, database-backed route: never prerender at build time.
export const dynamic = 'force-dynamic';

export default function NewPartPage() { return <PartEditor />; }
