// Local stand-in for @forge/bridge: serves test attachments from /files.
export const view = {
  getContext: async () => ({ extension: { content: { id: '123' }, config: window.__CONFIG__ } }),
  submit: async (p) => { window.__SUBMITTED__ = p; },
  close: async () => {},
};
const ATT = window.__ATTACHMENTS__;
export async function requestConfluence(url) {
  if (url.includes('/attachments')) {
    return new Response(JSON.stringify({ results: ATT.map((t, i) => ({ id: 'att' + i, title: t, fileSize: 1 })), _links: {} }), { headers: { 'content-type': 'application/json' } });
  }
  const m = url.match(/attachment\/att(\d+)\/download/);
  return fetch('/files/' + ATT[+m[1]]);
}
