// Not in Figma: 404 page.
import { Link } from 'react-router';

export default function NotFound() {
  return (
    <main className="page">
      <h1 className="page__title">Page not found</h1>
      <p>
        That page doesn’t exist. <Link to="/">Go to Home</Link>
      </p>
    </main>
  );
}
