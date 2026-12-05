import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ReaderPage } from "../reader/ReaderPage";
import "../design/tokens.css";
import "../design/reader.css";

history.scrollRestoration = "manual";
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<ReaderPage />} />
      <Route path="/read/:bookId/:chapterId?" element={<ReaderPage />} />
      <Route path="*" element={<a href="/">Открыть библиотеку</a>} />
    </Routes>
  </BrowserRouter>,
);
