import { useEffect, useState } from "react";

export type Book = { id: string; title: string; author: string };
export type Chapter = { id: string; title: string; file: string };
export type Block = { id: string; markdown: string };

const booksRoot = import.meta.env.BASE_URL + "books/";

export async function readCatalog(): Promise<Book[]> {
  if (import.meta.env.MODE !== "pages") {
    const res = await fetch(booksRoot + "catalog.local.json", { cache: "no-cache" });
    if (res.ok && res.headers.get("content-type")?.includes("json")) return res.json();
    if (!res.ok && res.status !== 404) throw new Error("Каталог недоступен");
  }
  const base = await fetch(booksRoot + "catalog.json");
  if (!base.ok) throw new Error("Каталог недоступен");
  return base.json();
}

export async function readBook(
  id: string,
  signal: AbortSignal,
): Promise<Chapter[]> {
  const res = await fetch(booksRoot + encodeURIComponent(id) + "/book.json", {
    signal,
  });
  if (!res.ok) throw new Error("Не удалось открыть оглавление");
  return (await res.json()).chapters;
}

export function useChapter(book: string, chapter: Chapter) {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const res = await fetch(
        booksRoot +
          encodeURIComponent(book) +
          "/" +
          encodeURIComponent(chapter.file),
        { signal: controller.signal },
      );
      if (!res.ok) throw new Error("Не удалось открыть главу");
      const parts = (await res.text()).split(/^<!-- p:([\w-]+) -->\s*$/gm);
      const result: Block[] = [];
      for (let i = 1; i < parts.length; i += 2)
        result.push({ id: parts[i], markdown: parts[i + 1].trim() });
      if (!result.length) throw new Error("Нет абзацев");
      if (!controller.signal.aborted) setBlocks(result);
    }
    load().catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [book, chapter.file]);
  return { blocks, failed };
}
