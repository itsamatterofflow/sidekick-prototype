// Figma: "review details/default" (244427:59943), the published review.
// Header: name, state select, type tag, lock/close dates, ⋮ menu. Body: collapsible
// Purpose / Description / Guidance; side cards (Lens, Digital Review Package, Tasks,
// Workflow "Coming soon!") and the lead.
// Not designed: state change toast, ⋮ menu items, empty-section text.
import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import AppLayout from '../../layouts/AppLayout.jsx';
import Avatar from '../../components/Avatar/Avatar.jsx';
import Disclosure from '../../components/Disclosure/Disclosure.jsx';
import LinkCard from '../../components/LinkCard/LinkCard.jsx';
import Menu from '../../components/Menu/Menu.jsx';
import RichText from '../../components/RichText/RichText.jsx';
import Select from '../../components/Select/Select.jsx';
import Skeleton from '../../components/Skeleton/Skeleton.jsx';
import Tag from '../../components/Tag/Tag.jsx';
import { useToast } from '../../components/Toast/useToast.js';
import { personById, reviews } from '../../utils/storage.js';
import { formatYmd, localYmd } from '../../utils/format.js';
import NotFound from '../system/NotFound.jsx';
import { REVIEW_STATES } from './reviewStates.js';
import './ReviewDetails.css';

const dateChip = (ymd, future, past) =>
  ymd ? `${ymd >= localYmd() ? future : past} ${formatYmd(ymd)}` : null;

export default function ReviewDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [state, setState] = useState({ id: null, review: undefined });

  useEffect(() => {
    let live = true;
    reviews.load(id).then((review) => live && setState({ id, review }));
    return () => {
      live = false;
    };
  }, [id]);

  const loading = state.id !== id;
  const review = state.review;

  useEffect(() => {
    if (review?.name) document.title = `${review.name} · Review Details · Sidekick`;
  }, [review?.name]);

  if (!loading && !review) return <NotFound />;
  if (!loading && review.status === 'draft')
    return <Navigate to={`/reviews/${id}/builder`} replace />;

  if (loading) {
    return (
      <AppLayout title="Review Details" header={{ title: <Skeleton width={200} height={14} /> }}>
        <div className="rd" role="status" aria-busy="true" aria-label="Loading review">
          <div className="rd__sections">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rd__skeleton-card">
                <Skeleton width={120} height={18} />
                <Skeleton />
                <Skeleton width="80%" />
                <Skeleton width="90%" />
              </div>
            ))}
          </div>
          <div className="rd__side">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} height={72} />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  const leads = (review.leadIds || []).map(personById).filter(Boolean);

  const changeState = async (value) => {
    if (value === review.reviewState) return;
    const updated = await reviews.setReviewState(id, value);
    setState({ id, review: updated });
    toast.show({ title: `Review is now ${value}`, tone: 'success' });
  };

  const menuItems = [
    {
      label: 'Copy link',
      onSelect: async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          toast.show({ title: 'Link copied', tone: 'success' });
        } catch {
          toast.show({ title: 'Couldn’t copy the link', description: window.location.href });
        }
      },
    },
    {
      label: 'Move back to draft',
      onSelect: async () => {
        await reviews.unpublish(id);
        toast.show({
          title: 'Moved back to draft',
          description: 'Edit it in the Review Builder, then publish again.',
          tone: 'info',
        });
        navigate(`/reviews/${id}/builder`);
      },
    },
  ];

  return (
    <AppLayout
      title="Review Details"
      header={{
        title: review.name,
        extras: (
          <Select
            size="sm"
            aria-label="Review state"
            options={REVIEW_STATES}
            value={review.reviewState || 'Accepting Comments'}
            onChange={changeState}
          />
        ),
        actions: (
          <>
            <Tag tone="primary">{review.type.replace(' Review', '')}</Tag>
            {review.lockingDate && (
              <Tag tone="outline" icon="calendar">
                {dateChip(review.lockingDate, 'Locks', 'Locked')}
              </Tag>
            )}
            {review.closingDate && (
              <Tag tone="outline" icon="calendar">
                {dateChip(review.closingDate, 'Closes', 'Closed')}
              </Tag>
            )}
            <Menu label="More actions" items={menuItems} />
          </>
        ),
      }}
    >
      <div className="rd">
        <div className="rd__sections">
          <Disclosure title="Purpose">
            <RichText text={review.purpose} empty="No purpose added." />
          </Disclosure>
          <Disclosure title="Description">
            <RichText text={review.description} empty="No description added." />
          </Disclosure>
          <Disclosure title="Guidance">
            <RichText text={review.guidance} empty="No guidance added." />
          </Disclosure>
        </div>
        <div className="rd__side">
          <nav aria-label="Review contents" className="rd__cards">
            <LinkCard icon="lens" label="Lens" to={`/reviews/${id}/lens`} />
            <LinkCard
              icon="folder-search"
              label="Digital Review Package"
              to={`/reviews/${id}/package`}
            />
            <LinkCard icon="tasks" label="Tasks" to={`/reviews/${id}/tasks`} />
            <LinkCard icon="workflow" label="Workflow" disabled />
          </nav>
          {leads.length > 0 && (
            <p className="rd__lead">
              <span className="rd__lead-label">Lead:</span>
              {leads.map((p, i) => (
                <span key={p.id} className="rd__lead-person">
                  <Avatar person={p} size="sm" showName />
                  {i < leads.length - 1 && ','}
                </span>
              ))}
            </p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
