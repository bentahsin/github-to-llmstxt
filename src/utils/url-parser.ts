export const extractUsernameFromUrl = (url: string): string => {
  try {
    const cleanUrl = url.endsWith('/') ? url.slice(0, -1) : url;
    const segments = new URL(cleanUrl).pathname.split('/').filter(Boolean);
    if (segments.length === 0) throw new Error();
    return segments[segments.length - 1];
  } catch (error) {
    throw new Error(`Invalid GitHub URL provided: ${url}`);
  }
};