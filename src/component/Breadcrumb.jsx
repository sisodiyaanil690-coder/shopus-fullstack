import { Link } from "react-router-dom";

function Breadcrumb({ name }) {
  return (
    <>
      <section className="blog about-blog">
        <div className="container">
          <div className="blog-bradcrum d-flex gap-2">
            <span className="g-2">
              <Link to="/">Home</Link>
            </span>
            <span className="devider">/</span>
            <span>
              <Link> {name}</Link>
            </span>
          </div>
          <div className="blog-heading about-heading">
            <h1 className="heading">{name}</h1>
          </div>
        </div>
      </section>
    </>
  );
}
export default Breadcrumb;
