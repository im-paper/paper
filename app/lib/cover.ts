const maxFileSize = 12 * 1024 * 1024;

export async function prepareCover(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("JPG, PNG, WebP 이미지를 선택해 주세요.");
  }
  if (file.size > maxFileSize) {
    throw new Error("12MB 이하 이미지를 선택해 주세요.");
  }

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("이미지를 열 수 없어요. 다른 파일을 선택해 주세요.");
  });

  try {
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context)
      throw new Error("이 브라우저에서는 이미지를 처리할 수 없어요.");

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.85, 0.65, 0.45]) {
      const result = canvas.toDataURL("image/webp", quality);
      if (result.length <= 900_000) return result;
    }
    throw new Error(
      "이미지를 저장하기에 용량이 커요. 더 작은 이미지를 선택해 주세요.",
    );
  } finally {
    bitmap.close();
  }
}
