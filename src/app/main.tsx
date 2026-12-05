import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter, Route, Routes } from "react-router-dom";
import { ReaderPage } from "../reader/ReaderPage";
import "../design/tokens.css";
import "../design/reader.css";

history.scrollRestoration = "manual";
const Router = import.meta.env.MODE === "pages" ? HashRouter : BrowserRouter;
createRoot(document.getElementById("root")!).render(
  <Router>
    <Routes>
      <Route path="/" element={<ReaderPage />} />
      <Route path="/read/:bookId/:chapterId?" element={<ReaderPage />} />
      <Route path="*" element={<a href={import.meta.env.BASE_URL}>Открыть библиотеку</a>} />
    </Routes>
  </Router>,
);
