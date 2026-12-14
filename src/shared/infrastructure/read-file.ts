/** `File.text()`/`arrayBuffer()` no existen en jsdom ni en Safari viejos; `FileReader` sí. */
const read = <T>(start: (reader: FileReader) => void): Promise<T> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as T);
    reader.onerror = () => reject(reader.error);
    start(reader);
  });

export const readText = (file: File): Promise<string> => read<string>((r) => r.readAsText(file));

export const readBytes = async (file: File): Promise<Uint8Array> =>
  new Uint8Array(await read<ArrayBuffer>((r) => r.readAsArrayBuffer(file)));
