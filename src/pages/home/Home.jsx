// Not in Figma: temporary Home, a list of reviews (drafts open the builder, published open
// the details). It will be replaced when the Home page is in scope.
import { useMemo } from 'react';
import { Link } from 'react-router';
import { reviews } from '../../utils/storage.js';
import { useStorageVersion } from '../../utils/useStorage.js';

export default function Home() {
  const v = useStorageVersion();
  const list = useMemo(() => reviews.list(), [v]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="page">
      <h1 className="page__title">Reviews</h1>
      <p>
        <Link to="/reviews/new">New review</Link>
      </p>
      {list.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        <ul>
          {list.map((r) => (
            <li key={r.id}>
              <Link to={r.status === 'draft' ? `/reviews/${r.id}/builder` : `/reviews/${r.id}`}>
                {r.name || 'Untitled review'}
              </Link>{' '}
              ({r.status === 'draft' ? 'Draft' : 'Published'})
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
