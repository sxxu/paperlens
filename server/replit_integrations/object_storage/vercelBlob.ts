import { createHash } from "node:crypto";
import { Readable } from "node:stream";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { get } from "@vercel/blob";

export function getUserStoragePrefix(userId: string): string {
  const userKey = createHash("sha256").update(userId).digest("hex");
  return `paperlens/${userKey}/`;
}

export async function getPrivateBlobStream(pathname: string) {
  const result = await get(pathname, { access: "private" });
  if (!result || result.statusCode !== 200) return null;
  return {
    stream: Readable.fromWeb(result.stream as unknown as WebReadableStream),
    contentType: result.blob.contentType,
    size: result.blob.size,
  };
}
