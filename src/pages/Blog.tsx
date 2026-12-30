import { useEffect } from "react";
import Shell from "@/components/site/Shell";
import { PostList } from "@/components/site/Writing";

const Blog = () => {
  useEffect(() => {
    document.title = "Writing by Ricky";
  }, []);

  return (
    <Shell>
      <div className="wrap page">
        <h1>Writing</h1>
        <p className="lede">Security findings, tools and hardware notes.</p>
        <PostList heading="h2" />
      </div>
    </Shell>
  );
};

export default Blog;
