/**
 * Converts a File object into a base64 encoded string and its mimeType.
 * The base64 string does not include the `data:mime/type;base64,` prefix.
 * @param file The file to convert.
 * @returns A promise that resolves to an object containing the base64 data and mimeType.
 */
export function fileToBase64(file: File): Promise<{ base64Data: string; mimeType: string; }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // The result is a data URL: "data:[mimeType];base64,[base64Data]"
      // We need to split it to get the raw base64 data.
      const base64Data = result.split(',')[1];
      if (!base64Data) {
        reject(new Error("Could not extract base64 data from file."));
        return;
      }
      resolve({ base64Data, mimeType: file.type });
    };
    reader.onerror = (error) => reject(error);
  });
}
