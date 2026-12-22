// Not in Figma: temporary Home (Home page 3049:196282 isn't in scope yet). Lists drafts
// (open the Review Builder) and published reviews (open Review Details), built from the
// library patterns used elsewhere. It will be replaced when Home is designed.
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import AppLayout from '../../layouts/AppLayout.jsx';
import Avatar from '../../components/Avatar/Avatar.jsx';
import Button from '../../components/Button/Button.jsx';
import Icon from '../../components/Icon/Icon.jsx';
import Skeleton from '../../components/Skeleton/Skeleton.jsx';
import Tag from '../../components/Tag/Tag.jsx';
import { personById, reviews } from '../../utils/storage.js';
import { useStorageVersion } from '../../utils/useStorage.js';
import { formatStamp } from '../../utils/format.js';
import './Home.css';

function ReviewRow({ review }) {
  const draft = review.status === 'draft';
  const leads = (review.leadIds || []).map(personById).filter(Boolean);
  return (
    <li>
      <Link
        className="home-row"
        to={draft ? `/reviews/${review.id}/builder` : `/reviews/${review.id}`}
      >
        <Icon name={draft ? 'document' : 'tasks'} size={20} className="home-row__icon" />
        <span className="home-row__main">
          <span className="home-row__name">{review.name.trim() || 'Untitled review'}</span>
          <span className="home-row__meta">
            #{review.number} · Modified {formatStamp(review.modifiedAt)}
          </span>
        </span>
        <span
          className="home-row__leads"
          aria-label={`Leads: ${leads.map((p) => p.name).join(', ') || 'none'}`}
        >
          {leads.map((p) => (
            <Avatar key={p.id} person={p} />
          ))}
        </span>
        <Tag tone={draft ? 'neutral' : 'primary'}>
          {draft ? 'Draft' : review.reviewState || 'Published'}
        </Tag>
        <Icon name="arrow-right" size={16} className="home-row__icon" />
      </Link>
    </li>
  );
}

function Group({ title, items }) {
  if (items.length === 0) return null;
  return (
    <section className="home__group" aria-labelledby={`home-${title}`}>
      <h2 className="home__group-title" id={`home-${title}`}>
        {title} <span className="home__count">{items.length}</span>
      </h2>
      <ul className="home__list">
        {items.map((r) => (
          <ReviewRow key={r.id} review={r} />
        ))}
      </ul>
    </section>
  );
}

export default function Home() {
  const version = useStorageVersion();
  const [list, setList] = useState(null);

  useEffect(() => {
    document.title = 'Reviews · Sidekick';
    let live = true;
    reviews.loadAll().then((all) => live && setList(all));
    return () => {
      live = false;
    };
  }, [version]);

  const newButton = (
    <Button as={Link} to="/reviews/new" icon="add">
      New review
    </Button>
  );

  return (
    <AppLayout title="Home" header={{ title: 'Reviews', actions: newButton }}>
      <div className="home">
        {list === null ? (
          <div className="home__list" role="status" aria-busy="true" aria-label="Loading reviews">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={64} />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="home__empty">
            <Icon name="document" size={32} />
            <h2 className="home__empty-title">No reviews yet</h2>
            <p>Create a review, add its details, then publish it to open it for comments.</p>
            {newButton}
          </div>
        ) : (
          <>
            <Group title="Drafts" items={list.filter((r) => r.status === 'draft')} />
            <Group title="Published" items={list.filter((r) => r.status !== 'draft')} />
          </>
        )}
      </div>
    </AppLayout>
  );
}
