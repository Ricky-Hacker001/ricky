import { useEffect } from "react";
import { Link } from "react-router-dom";
import Shell from "@/components/site/Shell";

const NotFound = () => {
  useEffect(() => {
    document.title = "Page not found | Ricky";
  }, []);

  return (
    <Shell>
      <div className="wrap page">
        <h1>No connection here</h1>
        <p className="lede">This address doesn't lead to a page. It may have moved or been mistyped.</p>
        <p className="hero-actions">
          <Link className="btn btn-red" to="/">Go to the home page</Link>
          <Link className="btn btn-line" to="/blog">Browse the writing</Link>
        </p>
      </div>
    </Shell>
  );
};

export default NotFound;
