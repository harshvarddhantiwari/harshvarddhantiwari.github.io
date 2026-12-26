const address = process.env.PAGES_URL;
export const url = new URL(address || 'http://localhost:4322/');
if (address && address !== 'https://harshvarddhantiwari.github.io/') {
  throw new Error('Expected the account-level GitHub Pages URL');
}
export const base = url.pathname;
export const publish = Boolean(address);
