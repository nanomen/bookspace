import {
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
} from "react";
import { ChapterContent, ReaderHeader } from "./ReadingView";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import {
  readBook,
  readCatalog,
  useChapter,
  type Book,
  type Chapter,
} from "./library";
import { useReader } from "./store";
import { useAutoHideHeader, useReadingPosition } from "./position";
import { BookmarkList, LibraryDrawer, Panel, ReadingControls } from "./Panels";

const url = (book: string, chapter = "") =>
  "/read/" + encodeURIComponent(book) + "/" + encodeURIComponent(chapter);
const retry = () => window.location.reload();
function Status({
  message,
  error = false,
}: {
  message: string;
  error?: boolean;
}) {
  return (
    <main className="status">
      <p role="status">{message}</p>
      {error && <button onClick={retry}>Повторить</button>}
    </main>
  );
}

export function ReaderPage() {
  const { bookId, chapterId } = useParams();
  const [books, setBooks] = useState<Book[]>();
  const [failed, setFailed] = useState(false);
  const theme = useReader((s) => s.theme);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    const pageColor = getComputedStyle(root).getPropertyValue("--reader-bg").trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", pageColor);
  }, [theme]);
  useEffect(() => {
    readCatalog()
      .then(setBooks)
      .catch(() => setFailed(true));
  }, []);
  if (failed)
    return <Status message="Не удалось загрузить библиотеку." error />;
  if (!books) return <Status message="Открываем библиотеку…" />;
  if (!books.length) return <Status message="В библиотеке пока нет книг." />;
  const book = books.find((b) => b.id === bookId);
  if (!book) {
    const last =
      books.find((b) => b.id === useReader.getState().lastBook) ?? books[0];
    return <Navigate replace to={url(last.id)} />;
  }
  return (
    <BookReader key={book.id} book={book} books={books} chapterId={chapterId} />
  );
}

type BookProps = { book: Book; books: Book[] };
function BookReader({
  book,
  books,
  chapterId,
}: BookProps & { chapterId?: string }) {
  const [chapters, setChapters] = useState<Chapter[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    readBook(book.id, c.signal)
      .then(setChapters)
      .catch(() => {
        if (!c.signal.aborted) setFailed(true);
      });
    return () => c.abort();
  }, [book.id]);
  if (failed) return <Status message="Не удалось открыть оглавление." error />;
  if (!chapters) return <Status message="Открываем книгу…" />;
  if (!chapters.length) return <Status message="В книге пока нет глав." />;
  const chapter = chapters.find((c) => c.id === chapterId);
  if (!chapter) {
    const saved = useReader.getState().positions[book.id];
    return (
      <Navigate
        replace
        to={url(
          book.id,
          (chapters.find((c) => c.id === saved?.chapter) ?? chapters[0]).id,
        )}
      />
    );
  }
  return (
    <ChapterReader key={chapter.id} {...{ book, books, chapter, chapters }} />
  );
}

function ChapterReader({
  book,
  books,
  chapter,
  chapters,
}: BookProps & { chapter: Chapter; chapters: Chapter[] }) {
  const { blocks, failed } = useChapter(book.id, chapter);
  const [panel, setPanel] = useState<
    "library" | "controls" | "bookmarks" | null
  >(null);
  const navigate = useNavigate();
  const size = useReader((s) => s.size);
  const current = useReadingPosition(
    book.id,
    chapter.id,
    !!blocks.length,
    size,
  );
  const hidden = useAutoHideHeader();
  const next = chapters[chapters.indexOf(chapter) + 1];
  const target = blocks.find((b) => b.id === current);
  const mark = target && {
    book: book.id,
    chapter: chapter.id,
    title: chapter.title,
    paragraph: current,
    excerpt: target.markdown.slice(0, 100),
  };
  function open(bookId: string, chapterId?: string, paragraph?: string) {
    setPanel(null);
    if (paragraph && bookId === book.id && chapterId === chapter.id)
      document.getElementById(paragraph)?.scrollIntoView();
    else {
      if (paragraph && chapterId)
        useReader
          .getState()
          .remember(bookId, { chapter: chapterId, paragraph });
      navigate(url(bookId, chapterId));
    }
  }
  return (
    <div
      className="reader"
      style={{ "--reader-zoom": 1 + size / 10 } as CSSProperties}
    >
      <ReaderHeader hidden={hidden} open={() => setPanel("library")} />
      <ChapterContent
        {...{ chapter, blocks, failed }}
        next={next && (() => open(book.id, next.id))}
      />
      <button
        className="tools"
        aria-label="Настройки чтения"
        onClick={() => setPanel("controls")}
      >
        Аа
      </button>
      {panel && (
        <Panel
          title={
            {
              library: "Библиотека",
              controls: "Настройки чтения",
              bookmarks: "Мои закладки",
            }[panel]
          }
          side={panel === "library"}
          close={() => setPanel(null)}
        >
          {panel === "library" && (
            <LibraryDrawer
              {...{ books, book, chapters, open }}
              current={chapter.id}
            />
          )}
          {panel === "controls" && (
            <ReadingControls
              mark={mark}
              showList={() => setPanel("bookmarks")}
            />
          )}
          {panel === "bookmarks" && (
            <BookmarkList
              book={book.id}
              jump={(b) => open(b.book, b.chapter, b.paragraph)}
            />
          )}
        </Panel>
      )}
    </div>
  );
}
