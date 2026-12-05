import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Position = { chapter: string; paragraph: string };
export type Bookmark = Position & {
  book: string;
  title: string;
  excerpt: string;
};
type State = {
  theme: "light" | "dark";
  size: number;
  lastBook: string;
  positions: Record<string, Position>;
  bookmarks: Bookmark[];
  setSize(size: number): void;
  switchTheme(): void;
  remember(book: string, position: Position): void;
  toggle(mark: Bookmark): void;
};
export function sameMark(a: Bookmark, b: Bookmark) {
  return (
    a.book === b.book && a.chapter === b.chapter && a.paragraph === b.paragraph
  );
}
export const useReader = create<State>()(
  persist(
    (set) => ({
      theme: "light",
      size: 0,
      lastBook: "",
      positions: {},
      bookmarks: [],
      setSize: (size) => set({ size }),
      switchTheme: () =>
        set((s) => ({ theme: s.theme === "light" ? "dark" : "light" })),
      remember: (book, position) =>
        set((s) => ({
          lastBook: book,
          positions: { ...s.positions, [book]: position },
        })),
      toggle: (mark) =>
        set((s) => ({
          bookmarks: s.bookmarks.some((m) => sameMark(m, mark))
            ? s.bookmarks.filter((m) => !sameMark(m, mark))
            : [...s.bookmarks, mark],
        })),
    }),
    { name: "bookspace-reader-v1" },
  ),
);
