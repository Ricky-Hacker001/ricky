import { Suspense } from "react";
import { renderToString } from "react-dom/server";
import { Route, Routes, StaticRouter } from "react-router-dom";
import Index from "./pages/Index";
import Blog from "./pages/Blog";
import BlogDetail from "./pages/BlogDetail";
import NotFound from "./pages/NotFound";
import { BLOGS } from "./data/blogs";

/** Used only at build time by scripts/prerender.mjs. Keep the routes in step with App.tsx. */
export const render = (url: string) =>
  renderToString(
    <StaticRouter location={url}>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:id" element={<BlogDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </StaticRouter>
  );

export type Page = { path: string; title?: string; description?: string; image?: string; article?: boolean };

/** Titles match the ones each page sets in the browser. The home page keeps index.html's own tags. */
export const pages: Page[] = [
  { path: "/" },
  { path: "/blog", title: "Writing by Ricky", description: "Security findings, tools and hardware notes by Ricky." },
  ...BLOGS.map((b) => ({
    path: `/blog/${b.id}`,
    title: `${b.title} | Ricky`,
    description: b.description,
    image: `/images/posts/${b.id}.png`,
    article: true,
  })),
];
