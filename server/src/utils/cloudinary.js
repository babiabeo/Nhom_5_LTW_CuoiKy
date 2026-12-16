import { v2 as cloudinary } from "cloudinary";

function uploadToCloudinaryFolder(buffer, folder) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          resource_type: "image",
        },
        (err, res) => {
          if (err) return reject(err);
          resolve(res);
        },
      )
      .end(buffer);
  });
}

export function uploadToCloudinary(buffer) {
  return uploadToCloudinaryFolder(buffer, "cookbook_recipes");
}

export function uploadAvatarToCloudinary(buffer) {
  return uploadToCloudinaryFolder(buffer, "avatars");
}

function getPublicIdFromUrl(url) {
  if (!url || !url.includes("res.cloudinary.com")) return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^.]+$/);
  return match ? match[1] : null;
}

export async function deleteCloudinaryImage(url) {
  const publicId = getPublicIdFromUrl(url);
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("Lỗi xóa ảnh cũ trên Cloudinary:", err.message);
  }
}
