// Confluence access through the Forge bridge. Replaces AP.context / AP.request from the Connect version.
import { requestConfluence } from '@forge/bridge';

export const FILE_PARAMS = ['file1', 'file2', 'file3', 'file4', 'file5'];

export async function listPageAttachments(pageId) {
  const attachments = [];
  let url = `/wiki/api/v2/pages/${pageId}/attachments?limit=250`;
  while (url) {
    const res = await requestConfluence(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Attachment list failed: ${res.status}`);
    const body = await res.json();
    for (const a of body.results || []) attachments.push({ id: a.id, title: a.title, size: a.fileSize });
    const next = body._links && body._links.next;
    url = next ? (next.startsWith('/wiki') ? next : `/wiki${next}`) : null;
  }
  return attachments;
}

export async function downloadAttachment(pageId, attachment) {
  const res = await requestConfluence(
    `/wiki/rest/api/content/${pageId}/child/attachment/${attachment.id}/download`
  );
  if (!res.ok) throw new Error(`Download of ${attachment.title} failed: ${res.status}`);
  const data = await res.arrayBuffer();
  return new File([new Blob([data])], attachment.title);
}
