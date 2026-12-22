// Figma: "review setup/review details/01" (5624:9029). Loads the draft, then renders the
// Review Details form. Published reviews redirect to their details page.
import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import BuilderLayout from '../../layouts/BuilderLayout.jsx';
import Skeleton from '../../components/Skeleton/Skeleton.jsx';
import Card from '../../components/Card/Card.jsx';
import Button from '../../components/Button/Button.jsx';
import { reviews } from '../../utils/storage.js';
import NotFound from '../system/NotFound.jsx';
import ReviewDetailsForm from './ReviewDetailsForm.jsx';
import './ReviewBuilder.css';

export default function ReviewBuilder() {
  const { id } = useParams();
  const [state, setState] = useState({ id: null, review: undefined });

  useEffect(() => {
    let live = true;
    reviews.load(id).then((review) => live && setState({ id, review }));
    return () => {
      live = false;
    };
  }, [id]);

  const loading = state.id !== id;
  if (!loading && !state.review) return <NotFound />;
  if (!loading && state.review.status !== 'draft')
    return <Navigate to={`/reviews/${id}`} replace />;

  if (loading) {
    return (
      <BuilderLayout
        review={{ id }}
        current="details"
        title="Review Details"
        actions={<Button disabled>Publish</Button>}
      >
        <Card className="rb-form" role="status" aria-busy="true" aria-label="Loading review">
          <Skeleton width={160} height={12} />
          <div className="rb-row rb-row--name">
            <Skeleton height={40} />
            <Skeleton width={180} height={40} />
          </div>
          <div className="rb-row rb-row--three">
            <Skeleton height={40} />
            <Skeleton height={40} />
            <Skeleton height={40} />
          </div>
          <Skeleton height={112} />
          <Skeleton height={112} />
        </Card>
      </BuilderLayout>
    );
  }

  return <ReviewDetailsForm key={id} review={state.review} />;
}
