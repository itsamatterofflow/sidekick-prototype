// Figma: Review Details form (5624:9029, "section" + "created by / modified by" footer).
// Not designed (built from library patterns): autosave status, inline validation messages,
// publish confirmation dialog, success toast.
// Props: review (draft review object).
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import BuilderLayout from '../../layouts/BuilderLayout.jsx';
import Avatar from '../../components/Avatar/Avatar.jsx';
import Button from '../../components/Button/Button.jsx';
import Card from '../../components/Card/Card.jsx';
import DateField from '../../components/DateField/DateField.jsx';
import Dialog from '../../components/Dialog/Dialog.jsx';
import Field from '../../components/Field/Field.jsx';
import Select from '../../components/Select/Select.jsx';
import Tag from '../../components/Tag/Tag.jsx';
import TextArea from '../../components/TextArea/TextArea.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import { useToast } from '../../components/Toast/useToast.js';
import { people, personById, reviews } from '../../utils/storage.js';
import { formatStamp, localYmd } from '../../utils/format.js';
import { REQUIRED_FIELDS, REVIEW_NAME_MAX, validateReview } from '../../utils/validation.js';

const EDITABLE = [
  'name',
  'leadIds',
  'lockingDate',
  'closingDate',
  'purpose',
  'description',
  'guidance',
];
const pick = (r) =>
  Object.fromEntries(EDITABLE.map((k) => [k, r[k] ?? (k === 'leadIds' ? [] : '')]));
const SAVE_DELAY = 600;

export default function ReviewDetailsForm({ review: initial }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [values, setValues] = useState(() => pick(initial));
  const [meta, setMeta] = useState(initial);
  const [touched, setTouched] = useState({});
  const [saveState, setSaveState] = useState('idle'); // idle | saving | saved
  const [confirming, setConfirming] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const timer = useRef(null);
  const pending = useRef(null);
  const refs = useRef({});

  const today = localYmd();
  const errors = useMemo(() => validateReview(values, today), [values, today]);
  const shown = (k) => (touched[k] ? errors[k] : undefined);
  const leadOptions = useMemo(() => people().map((p) => ({ value: p.id, label: p.name })), []);

  useEffect(() => {
    document.title = `${values.name.trim() || 'New review'} · Review Builder · Sidekick`;
  }, [values.name]);

  // Autosave: debounce writes; flush on unmount so leaving for another step keeps edits.
  const flush = () => {
    clearTimeout(timer.current);
    if (!pending.current) return;
    const updated = reviews.update(initial.id, pending.current);
    pending.current = null;
    if (updated) setMeta(updated);
    setSaveState('saved');
  };
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      if (pending.current) reviews.update(initial.id, pending.current);
    },
    [initial.id],
  );

  const set = (key) => (eventOrValue) => {
    const value = eventOrValue?.target ? eventOrValue.target.value : eventOrValue;
    setValues((v) => {
      const next = { ...v, [key]: value };
      pending.current = pick(next);
      return next;
    });
    setSaveState('saving');
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY);
  };
  const touch = (key) => () => setTouched((t) => ({ ...t, [key]: true }));

  const requestPublish = () => {
    setTouched(Object.fromEntries(REQUIRED_FIELDS.map((k) => [k, true])));
    const firstInvalid = REQUIRED_FIELDS.find((k) => errors[k]);
    if (firstInvalid) {
      refs.current[firstInvalid]?.focus();
      const count = REQUIRED_FIELDS.filter((k) => errors[k]).length;
      toast.show({
        title: 'Review not published',
        description: `Fix ${count === 1 ? 'the highlighted field' : `${count} highlighted fields`} first.`,
        tone: 'warning',
      });
      return;
    }
    flush();
    setConfirming(true);
  };

  const publish = async () => {
    setPublishing(true);
    try {
      const published = await reviews.publish(initial.id);
      toast.show({
        title: 'Review published',
        description: `${published.name} is open for comments.`,
        tone: 'success',
      });
      navigate(`/reviews/${initial.id}`);
    } catch {
      setPublishing(false);
      setConfirming(false);
      toast.show({
        title: 'Couldn’t publish the review',
        description: 'Try again.',
        tone: 'warning',
      });
    }
  };

  const creator = personById(meta.createdBy);
  const modifier = personById(meta.modifiedBy);
  const field = (key) => ({
    ref: (el) => (refs.current[key] = el),
    onBlur: touch(key),
  });

  return (
    <BuilderLayout
      review={initial}
      current="details"
      title="Review Details"
      actions={
        <>
          <span className="rb-save" role="status">
            {saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'Draft saved' : ''}
          </span>
          <Button onClick={requestPublish}>Publish</Button>
        </>
      }
    >
      <Card className="rb-form">
        <form
          className="rb-form__fields"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            requestPublish();
          }}
        >
          <p className="rb-required-note">
            <span aria-hidden="true">*</span> Indicates a required field.
          </p>

          <div className="rb-row rb-row--name">
            <Field label="Review Name" required error={shown('name')}>
              {(p) => (
                <TextField
                  {...p}
                  {...field('name')}
                  value={values.name}
                  onChange={set('name')}
                  placeholder="Enter review name"
                  maxLength={REVIEW_NAME_MAX + 20}
                  autoComplete="off"
                  invalid={!!shown('name')}
                />
              )}
            </Field>
            <div className="rb-id">
              <p className="field__label" id="rb-id-label">
                Review ID
              </p>
              <div className="rb-id__value" aria-labelledby="rb-id-label" role="group">
                <span>{initial.number}</span>
                <Tag tone="container" size="md">
                  {initial.type}
                </Tag>
              </div>
            </div>
          </div>

          <div className="rb-row rb-row--three">
            <Field label="Lead" required error={shown('leadIds')}>
              {(p) => (
                <Select
                  {...p}
                  options={leadOptions}
                  multiple
                  value={values.leadIds}
                  onChange={set('leadIds')}
                  onBlur={touch('leadIds')}
                  leadingIcon="person"
                  placeholder="Team Member"
                  heading="Team"
                  invalid={!!shown('leadIds')}
                  triggerRef={(el) => (refs.current.leadIds = el)}
                />
              )}
            </Field>
            <Field label="Locking Date" required error={shown('lockingDate')}>
              {(p) => (
                <DateField
                  {...p}
                  {...field('lockingDate')}
                  value={values.lockingDate}
                  onChange={set('lockingDate')}
                  min={today}
                  invalid={!!shown('lockingDate')}
                />
              )}
            </Field>
            <Field label="Closing Date" required error={shown('closingDate')}>
              {(p) => (
                <DateField
                  {...p}
                  {...field('closingDate')}
                  value={values.closingDate}
                  onChange={set('closingDate')}
                  min={values.lockingDate || today}
                  invalid={!!shown('closingDate')}
                />
              )}
            </Field>
          </div>

          {[
            ['purpose', 'Purpose', 'Enter the purpose of this Review'],
            ['description', 'Description', 'Enter the description of this Review'],
            ['guidance', 'Guidance', 'Enter some general guidance'],
          ].map(([key, label, placeholder]) => (
            <Field key={key} label={label}>
              {(p) => (
                <TextArea
                  {...p}
                  value={values[key]}
                  onChange={set(key)}
                  placeholder={placeholder}
                />
              )}
            </Field>
          ))}
        </form>
      </Card>

      <dl className="rb-meta">
        <div className="rb-meta__item">
          <dt>Created By:</dt>
          <dd>
            <Avatar person={creator} size="sm" showName />
            <span className="rb-meta__time">{formatStamp(meta.createdAt)}</span>
          </dd>
        </div>
        <div className="rb-meta__item">
          <dt>Modified By:</dt>
          <dd>
            <Avatar person={modifier} size="sm" showName />
            <span className="rb-meta__time">{formatStamp(meta.modifiedAt)}</span>
          </dd>
        </div>
      </dl>

      <Dialog
        open={confirming}
        onClose={() => !publishing && setConfirming(false)}
        title="Publish this review?"
        actions={
          <>
            <Button onClick={publish} loading={publishing}>
              {publishing ? 'Publishing…' : 'Publish'}
            </Button>
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={publishing}>
              Cancel
            </Button>
          </>
        }
      >
        <strong className="rb-confirm-name">{values.name.trim()}</strong> will be visible to its
        team and open for comments until it locks.
      </Dialog>
    </BuilderLayout>
  );
}
