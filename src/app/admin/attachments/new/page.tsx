import AttachmentEditor from '../AttachmentEditor';

// Private, database-backed route: never prerender at build time.
export const dynamic = 'force-dynamic';

export default function NewAttachmentPage() { return <AttachmentEditor />; }
