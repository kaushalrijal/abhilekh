import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { processDocument } from "@/utils/documentProcessor";

const f = createUploadthing();

export const ourFileRouter = {
  documentUploader: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
    pdf: { maxFileSize: "16MB", maxFileCount: 1 },
  })
    .middleware(async ({ req }) => {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) throw new UploadThingError("Unauthorized");

      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Upload complete for userId:", metadata.userId);
      console.log("file url", file.url);

      const document = await prisma.document.create({
        data: {
            fileUrl: file.url,
            fileName: file.name,
            fileType: file.type || "application/octet-stream", // UploadThing might not give type directly, usually accessible via file object if typed correctly, or we infer. 
            // Actually file object has name, size, key, url. Type might need inference or passed via header? 
            // Wait, UploadThing file object usually just name/key/url/size.
            // We can infer type from extension for now.
            uploadedById: metadata.userId,
            ocrStatus: "PENDING",
        },
      });

      // Trigger processing
      // processDocument expects a File object. We need to fetch the file content.
      try {
        const response = await fetch(file.url);
        const blob = await response.blob();
        // Create a File-like object (interface compatible with what processDocument/runOCR needs)
        const fileObj = new File([blob], file.name, { type: blob.type });
        
        // Run processing in background
        processDocument(document.id, fileObj).catch((error) => {
             console.error("Document processing error:", error)
        });
      } catch (e) {
        console.error("Error fetching file for processing:", e);
      }

      return { uploadedBy: metadata.userId, documentId: document.id };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
