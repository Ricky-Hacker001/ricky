import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Shell from "@/components/site/Shell";
import PostBody from "@/components/blog/PostBody";
import { BLOGS, getBlog } from "@/data/blogs";
import NotFound from "./NotFound";

const BlogDetail = () => {
  const { id } = useParams();
  const blog = getBlog(id);

  useEffect(() => {
    if (blog) document.title = `${blog.title} | Ricky`;
  }, [blog]);

  if (!blog) return <NotFound />;
  const next = BLOGS[(BLOGS.indexOf(blog) + 1) % BLOGS.length];

  return (
    <Shell>
      <article className="wrap page post">
        <Link to="/blog">All writing</Link>
        <h1>{blog.title}</h1>
        <p className="lede">{blog.description}</p>
        <p className="stack">{blog.date}</p>
        <PostBody content={blog.content} />
        <p className="notice">
          For education and authorised testing only. Use these techniques on systems you own or have written permission to test.
        </p>
        <p className="next">
          Next: <Link to={`/blog/${next.id}`}>{next.title}</Link>
        </p>
      </article>
    </Shell>
  );
};

export default BlogDetail;
