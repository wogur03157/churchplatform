import { api } from "@/lib/api";

const MAX_SIDE = 1600;
const JPEG_QUALITY = 0.82;

/**
 * 휴대폰 사진처럼 큰 이미지를 긴 변 1600px JPEG로 줄입니다(저장소 용량·로딩 속도).
 * GIF·작은 이미지는 그대로 둡니다.
 */
export async function shrink(file: File): Promise<{ base64: string; mimeType: string }> {
  const toBase64 = (blob: Blob) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });

  if (file.type === "image/gif") return { base64: await toBase64(file), mimeType: file.type };

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return { base64: await toBase64(file), mimeType: file.type };
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 1.5 * 1024 * 1024) {
    bitmap.close();
    return { base64: await toBase64(file), mimeType: file.type };
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  if (!blob) return { base64: await toBase64(file), mimeType: file.type };
  return { base64: await toBase64(blob), mimeType: "image/jpeg" };
}

/** 게시판 이미지 업로드. 올린 이미지의 주소(url)를 돌려줍니다. */
export async function uploadPostImage(file: File): Promise<string> {
  const { base64, mimeType } = await shrink(file);
  const res = await api.post<{ success: boolean; url?: string; message?: string }>("/posts/upload-image", {
    fileData: base64,
    mimeType,
  });
  if (!res.success || !res.url) throw new Error(res.message ?? "이미지를 올리지 못했습니다");
  return res.url;
}

export async function uploadPostImages(files: FileList | File[]): Promise<string[]> {
  const urls: string[] = [];
  for (const file of Array.from(files)) urls.push(await uploadPostImage(file));
  return urls;
}
