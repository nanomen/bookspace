import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReader } from "./store";

function visibleParagraph() {
  const header = document.querySelector("header")!;
  const edge = Math.max(0, header.getBoundingClientRect().bottom);
  const paragraphs = [
    ...document.querySelectorAll<HTMLElement>("[data-paragraph]"),
  ];
  return (
    paragraphs.find((p) => p.getBoundingClientRect().bottom > edge + 1) ??
    paragraphs.at(-1)
  );
}

export function useReadingPosition(
  book: string,
  chapter: string,
  ready: boolean,
  size: number,
) {
  const [current, setCurrent] = useState("");
  const anchor = useRef("");
  useLayoutEffect(() => {
    if (!ready) return;
    let live = true;
    let active = false;
    const saved = useReader.getState().positions[book];
    const requested =
      anchor.current || (saved?.chapter === chapter ? saved.paragraph : "");
    function record() {
      if (!active || !live) return;
      const id = visibleParagraph()?.id;
      if (!id) return;
      setCurrent(id);
      anchor.current = id;
      const state = useReader.getState();
      if (
        state.lastBook !== book ||
        state.positions[book]?.chapter !== chapter ||
        state.positions[book]?.paragraph !== id
      )
        state.remember(book, { chapter, paragraph: id });
    }
    const restore = async () => {
      await document.fonts.ready;
      if (!live) return;
      if (
        requested &&
        requested !== document.querySelector("[data-paragraph]")?.id &&
        document.getElementById(requested)
      )
        document.getElementById(requested)!.scrollIntoView();
      else window.scrollTo(0, 0);
      active = true;
      record();
    };
    void restore();
    window.addEventListener("scroll", record, { passive: true });
    window.addEventListener("pagehide", record);
    return () => {
      live = false;
      window.removeEventListener("scroll", record);
      window.removeEventListener("pagehide", record);
    };
  }, [book, chapter, ready, size]);
  return current;
}

export function useAutoHideHeader() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let previous = window.scrollY;
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      if (Math.abs(y - previous) < 5 && y > 0) return;
      setHidden(
        y > (document.querySelector("header")?.offsetHeight ?? 0) &&
          y > previous,
      );
      previous = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden;
}
