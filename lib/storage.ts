import { put, del } from "@vercel/blob";

// Product, prebuilt and banner images live in the project's Vercel Blob store
// (rakitinid-blob). BLOB_READ_WRITE_TOKEN is read from the environment.
// The old DigitalOcean Space (rakitin-space) no longer exists.

const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";

/** Uploads an image and returns its public URL. A random suffix keeps each
 *  upload at a new URL, so a replaced photo never shows a cached old copy. */
export async function uploadImage(file: File, prefix: string): Promise<string> {
  const ext = (file.name.split(".").pop() || "png").toLowerCase();
  const blob = await put(`${prefix}.${ext}`, file, {
    access: "public",
    addRandomSuffix: true,
    contentType: file.type || undefined,
  });
  return blob.url;
}

/** Deletes an image we stored in Vercel Blob. URLs on other hosts (such as the
 *  old DigitalOcean Space) are skipped. Never throws. */
export async function deleteImage(url: string | null | undefined): Promise<void> {
  if (!url) return;
  try {
    if (!new URL(url).hostname.endsWith(BLOB_HOST_SUFFIX)) return;
    await del(url);
  } catch (error) {
    console.error("Error deleting image from Blob:", error);
  }
}
