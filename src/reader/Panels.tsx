import { useEffect, useRef, type ReactNode } from "react";
import {
  Bookmark as BookmarkIcon,
  BookMarked,
  ChevronRight,
  Minus,
  Moon,
  Plus,
  Sun,
  X,
} from "lucide-react";
import type { Book, Chapter } from "./library";
import { sameMark, useReader, type Bookmark } from "./store";

export function Panel({
  title,
  side,
  close,
  children,
}: {
  title: string;
  side?: boolean;
  close(): void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className={side ? "drawer" : "sheet"}
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }
      }}
    >
      <div className="panel-title">
        <h2>{title}</h2>
        <button className="icon" onClick={close} aria-label="Закрыть">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function LibraryDrawer({
  books,
  book,
  chapters,
  current,
  open,
}: {
  books: Book[];
  book: Book;
  chapters: Chapter[];
  current: string;
  open(book: string, chapter?: string): void;
}) {
  return (
    <nav>
      {books.map((b) => (
        <section key={b.id}>
          <button className="list-row book-title" onClick={() => open(b.id)}>
            {b.title}
          </button>
          {b.id === book.id &&
            chapters.map((c) => (
              <button
                className="list-row"
                key={c.id}
                aria-current={current === c.id ? "page" : undefined}
                onClick={() => open(b.id, c.id)}
              >
                {c.title}
              </button>
            ))}
        </section>
      ))}
    </nav>
  );
}

export function ReadingControls({
  mark,
  showList,
}: {
  mark?: Bookmark;
  showList(): void;
}) {
  const { size, theme, setSize, switchTheme, bookmarks, toggle } = useReader();
  const marked = !!mark && bookmarks.some((m) => sameMark(m, mark));
  return (
    <>
      <div className="setting">
        <span>Размер текста</span>
        <div className="stepper">
          <button
            className="icon"
            disabled={size <= -2}
            onClick={() => setSize(size - 1)}
            aria-label="Уменьшить шрифт"
          >
            <Minus />
          </button>
          <span aria-live="polite">{100 + size * 10}%</span>
          <button
            className="icon"
            disabled={size >= 4}
            onClick={() => setSize(size + 1)}
            aria-label="Увеличить шрифт"
          >
            <Plus />
          </button>
        </div>
      </div>
      <button
        className="list-row setting"
        onClick={switchTheme}
        aria-pressed={theme === "dark"}
      >
        Ночная тема {theme === "dark" ? <Moon /> : <Sun />}
      </button>
      <button
        className="list-row setting"
        disabled={!mark}
        aria-pressed={marked}
        onClick={() => mark && toggle(mark)}
      >
        {marked ? "Убрать закладку" : "Добавить закладку"}
        <BookmarkIcon fill={marked ? "currentColor" : "none"} />
      </button>
      <button className="list-row setting" onClick={showList}>
        Мои закладки <BookMarked />
      </button>
    </>
  );
}

export function BookmarkList({
  book,
  jump,
}: {
  book: string;
  jump(b: Bookmark): void;
}) {
  const marks = useReader((s) => s.bookmarks).filter((b) => b.book === book);
  return marks.length ? (
    marks.map((m) => (
      <button
        key={m.chapter + m.paragraph}
        className="list-row bookmark"
        onClick={() => jump(m)}
      >
        <small>{m.title}</small>
        <span>{m.excerpt}</span>
        <ChevronRight />
      </button>
    ))
  ) : (
    <p>В этой книге пока нет закладок.</p>
  );
}
