import { memo } from "react";
import { ArrowRight, Menu } from "lucide-react";
import Markdown from "react-markdown";
import type { Block, Chapter } from "./library";

export function ReaderHeader({
  hidden,
  open,
}: {
  hidden: boolean;
  open(): void;
}) {
  return (
    <header className={hidden ? "hidden" : ""}>
      <button className="icon" onClick={open} aria-label="Открыть библиотеку">
        <Menu />
      </button>
    </header>
  );
}

const ReaderParagraph = memo(function ReaderParagraph({
  block,
}: {
  block: Block;
}) {
  return (
    <div id={block.id} data-paragraph>
      <Markdown>{block.markdown}</Markdown>
    </div>
  );
});

export function ChapterContent({
  chapter,
  blocks,
  failed,
  next,
}: {
  chapter: Chapter;
  blocks: Block[];
  failed: boolean;
  next?: () => void;
}) {
  const match = chapter.title.match(/^(Глава\s+\d+)\s*[.·—:]\s*(.*)$/u);
  return (
    <main className="chapter">
      {match && <div className="chapter-number">{match[1]}</div>}
      <h1>{match?.[2] ?? chapter.title}</h1>
      {failed ? (
        <p role="alert">
          Не удалось загрузить главу.{" "}
          <button onClick={() => window.location.reload()}>Повторить</button>
        </p>
      ) : !blocks.length ? (
        <p role="status">Загрузка…</p>
      ) : (
        blocks.map((block) => <ReaderParagraph key={block.id} block={block} />)
      )}
      {next && blocks.length > 0 && (
        <button className="next" onClick={next}>
          Следующая глава <ArrowRight />
        </button>
      )}
    </main>
  );
}
