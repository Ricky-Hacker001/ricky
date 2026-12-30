import { Link } from "react-router-dom";
import { BLOGS } from "@/data/blogs";

const POSTS = [...BLOGS].sort((a, b) => Date.parse(`1 ${b.date}`) - Date.parse(`1 ${a.date}`));

export const PostList = ({ heading: H = "h3" }: { heading?: "h2" | "h3" }) => (
  <ul className="posts">
    {POSTS.map((b) => (
      <li key={b.id}>
        <Link to={`/blog/${b.id}`}>
          <time>{b.date}</time>
          <div>
            <H>{b.title}</H>
            <p>{b.description}</p>
          </div>
        </Link>
      </li>
    ))}
  </ul>
);

const Writing = () => (
  <section id="writing" className="section" aria-labelledby="writing-title">
    <div className="wrap">
      <h2 id="writing-title">Writing</h2>
      <PostList />
    </div>
  </section>
);

export default Writing;
