// Creates a draft review and opens it in the Review Builder. No Figma frame (a redirect).
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import Spinner from '../../components/Spinner/Spinner.jsx';

import { reviews } from '../../utils/storage.js';

export default function NewReview() {
  const navigate = useNavigate();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return; // StrictMode runs effects twice in dev
    started.current = true;
    reviews.createDraft().then((r) => navigate(`/reviews/${r.id}/builder`, { replace: true }));
  }, [navigate]);
  return (
    <main className="page page--center">
      <Spinner label="Creating review…" />
    </main>
  );
}
