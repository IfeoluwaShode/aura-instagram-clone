import { Id } from "../convex/_generated/dataModel";

/**
 * Uploads a local image URI to Convex storage via a pre-signed upload URL.
 */
export async function uploadImageToConvex(
  localUri: string,
  generateUploadUrl: () => Promise<string>
): Promise<Id<"_storage">> {
  const uploadUrl = await generateUploadUrl();

  const response = await fetch(localUri);
  if (!response.ok) {
    throw new Error("Could not read the selected image");
  }

  const blob = await response.blob();
  const contentType = blob.type || "image/jpeg";

  const uploadResult = await fetch(uploadUrl, {
    method: "POST",
    headers: { "Content-Type": contentType },
    body: blob,
  });

  if (!uploadResult.ok) {
    throw new Error("Image upload failed");
  }

  const { storageId } = (await uploadResult.json()) as {
    storageId: Id<"_storage">;
  };

  return storageId;
}
