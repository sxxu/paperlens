import type { Express } from "express";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { storage } from "../../storage";
import { requireUploadQuota, UsageError } from "../../usage";
import { isAuthenticated } from "../auth/replitAuth";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { getPrivateBlobStream, getUserStoragePrefix } from "./vercelBlob";

/**
 * Register object storage routes for file uploads.
 *
 * This provides example routes for the presigned URL upload flow:
 * 1. POST /api/uploads/request-url - Get a presigned URL for uploading
 * 2. The client then uploads directly to the presigned URL
 *
 * IMPORTANT: These are example routes. Customize based on your use case:
 * - Add authentication middleware for protected uploads
 * - Add file metadata storage (save to database after upload)
 * - Add ACL policies for access control
 */
export function registerObjectStorageRoutes(app: Express): void {
  const objectStorageService = new ObjectStorageService();

  if (process.env.STORAGE_PROVIDER === "vercel_blob" || process.env.VERCEL === "1") {
    app.post("/api/uploads/request-url", async (req, res) => {
      const isCompletion = req.body?.type === "blob.upload-completed";
      const continueUpload = async () => {
        try {
          const result = await handleUpload({
            body: req.body as HandleUploadBody,
            request: req,
            onBeforeGenerateToken: async (pathname) => {
              const userId = (req.user as any)?.claims?.sub as string | undefined;
              if (!userId) throw new Error("Authentication required.");

              await requireUploadQuota((req.user as any).claims);
              const prefix = getUserStoragePrefix(userId);
              if (!pathname.startsWith(prefix) || pathname.split("/").includes("..")) {
                throw new Error("Upload path is not owned by the signed-in user.");
              }
              if (!pathname.toLowerCase().endsWith(".pdf")) {
                throw new Error("Only PDF uploads are supported.");
              }

              return {
                allowedContentTypes: ["application/pdf"],
                maximumSizeInBytes: 20 * 1024 * 1024,
                tokenPayload: JSON.stringify({ userId }),
              };
            },
            onUploadCompleted: async ({ blob, tokenPayload }) => {
              const payload = tokenPayload ? JSON.parse(tokenPayload) : {};
              if (
                typeof payload.userId !== "string" ||
                !blob.pathname.startsWith(getUserStoragePrefix(payload.userId))
              ) {
                throw new Error("The completed upload does not match its signed owner.");
              }
            },
          });
          res.status(200).json(result);
        } catch (error) {
          if (error instanceof UsageError) return res.status(429).json({error:error.message});
          console.error("Vercel Blob upload authorization failed:", error);
          res.status(400).json({ error: "Could not authorize this PDF upload." });
        }
      };

      if (isCompletion) return continueUpload();
      isAuthenticated(req, res, (error) => {
        if (error) return res.status(401).json({ error: "Authentication required." });
        void continueUpload();
      });
    });

    app.get("/objects/:objectPath(*)", isAuthenticated, async (req, res) => {
      const userId = (req.user as any).claims.sub as string;
      const pathname = req.params.objectPath;
      try {
        const paper = await storage.getPaperByFilePathForUser(pathname, userId);
        if (!paper) return res.status(404).json({ error: "Object not found" });

        const blob = await getPrivateBlobStream(pathname);
        if (!blob) return res.status(404).json({ error: "Object not found" });
        res.set({
          "Content-Type": blob.contentType || "application/pdf",
          "Content-Length": blob.size,
          "Cache-Control": "private, no-store",
          "Content-Disposition": "inline",
        });
        blob.stream.on("error", (error) => {
          console.error("Vercel Blob stream failed:", error);
          if (!res.headersSent) res.status(500).json({ error: "Could not read PDF." });
        });
        blob.stream.pipe(res);
      } catch (error) {
        console.error("Vercel Blob download failed:", error);
        res.status(500).json({ error: "Could not read PDF." });
      }
    });
    return;
  }

  /**
   * Request a presigned URL for file upload.
   *
   * Request body (JSON):
   * {
   *   "name": "filename.jpg",
   *   "size": 12345,
   *   "contentType": "image/jpeg"
   * }
   *
   * Response:
   * {
   *   "uploadURL": "https://storage.googleapis.com/...",
   *   "objectPath": "/objects/uploads/uuid"
   * }
   *
   * IMPORTANT: The client should NOT send the file to this endpoint.
   * Send JSON metadata only, then upload the file directly to uploadURL.
   */
  app.post("/api/uploads/request-url", isAuthenticated, async (req, res) => {
    try {
      const { name, size, contentType } = req.body;

      if (!name) {
        return res.status(400).json({
          error: "Missing required field: name",
        });
      }

      const uploadURL = await objectStorageService.getObjectEntityUploadURL();

      // Extract object path from the presigned URL for later reference
      const objectPath = objectStorageService.normalizeObjectEntityPath(uploadURL);

      res.json({
        uploadURL,
        objectPath,
        // Echo back the metadata for client convenience
        metadata: { name, size, contentType },
      });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  });

  /**
   * Serve uploaded objects.
   *
   * GET /objects/:objectPath(*)
   *
   * This serves files from object storage. For public files, no auth needed.
   * For protected files, add authentication middleware and ACL checks.
   */
  app.get("/objects/:objectPath(*)", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).claims.sub as string;
      if (!await storage.getPaperByFilePathForUser(req.path, userId)) {
        return res.status(404).json({ error: "Object not found" });
      }
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      await objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ error: "Object not found" });
      }
      return res.status(500).json({ error: "Failed to serve object" });
    }
  });
}

