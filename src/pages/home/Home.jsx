// Figma: Home "small screen" (244424:21604): work items (tasks from each of your
// reviews) in a 2-column card grid, with a toolbar in the top bar: Saved Facet, Filters,
// sort by Review (+ direction), sort by Created Date (+ direction), Save As, Reset, and
// "Showing N of M work items". Not designed: facet/filter option lists, Save As dialog,
// empty and no-match states, Show more.
import { useEffect, useMemo, useState } from 'react';
import AppLayout from '../../layouts/AppLayout.jsx';
import Button from '../../components/Button/Button.jsx';
import Dialog from '../../components/Dialog/Dialog.jsx';
import Field from '../../components/Field/Field.jsx';
import Icon from '../../components/Icon/Icon.jsx';
import Select from '../../components/Select/Select.jsx';
import Skeleton from '../../components/Skeleton/Skeleton.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import WorkItemCard from '../../components/WorkItemCard/WorkItemCard.jsx';
import { useToast } from '../../components/Toast/useToast.js';
import { currentUser, KEYS, personById, read, reviews, write } from '../../utils/storage.js';
import { useStorageVersion } from '../../utils/useStorage.js';
import {
  applyView,
  BUILT_IN_FACETS,
  collectItems,
  DATE_SORTS,
  DEFAULT_VIEW,
  FILTERS,
  PAGE_SIZE,
  SORTS,
  viewForFacet,
} from './workItems.js';
import './Home.css';

const flip = (d) => (d === 'asc' ? 'desc' : 'asc');

export default function Home() {
  const version = useStorageVersion();
  const toast = useToast();
  const me = currentUser()?.id;
  const [all, setAll] = useState(null);
  const [view, setView] = useState(() => ({ ...DEFAULT_VIEW, ...read(KEYS.homeView, {}) }));
  const [saved, setSaved] = useState(() => read(KEYS.facets, []));
  const [shown, setShown] = useState(PAGE_SIZE);
  const [saving, setSaving] = useState(false);
  const [facetName, setFacetName] = useState('');
  const [nameError, setNameError] = useState('');

  useEffect(() => {
    document.title = 'Home · Sidekick';
    let live = true;
    reviews.loadAll().then((list) => live && setAll(list));
    return () => {
      live = false;
    };
  }, [version]);

  const update = (patch) => {
    const next = { ...view, ...patch };
    setView(next);
    write(KEYS.homeView, next); // outside the state updater: it notifies other components
    setShown(PAGE_SIZE);
  };

  const items = useMemo(() => (all ? collectItems(all, me) : []), [all, me]);
  const visible = useMemo(
    () => applyView(items, view, me, (id) => personById(id)?.name || ''),
    [items, view, me],
  );
  const facetOptions = [...BUILT_IN_FACETS, ...saved.map(({ value, label }) => ({ value, label }))];

  const saveFacet = (e) => {
    e.preventDefault();
    const name = facetName.trim();
    if (!name) return setNameError('Enter a name for this facet.');
    if (facetOptions.some((f) => f.label.toLowerCase() === name.toLowerCase()))
      return setNameError('A facet with this name already exists.');
    const facet = { value: `saved-${Date.now()}`, label: name, view: { ...view } };
    const next = [...saved, facet];
    setSaved(next);
    write(KEYS.facets, next);
    update({ ...view, facet: facet.value });
    setSaving(false);
    toast.show({
      title: `Saved “${name}”`,
      description: 'Find it under Saved Facet.',
      tone: 'success',
    });
  };

  const toolbar = (
    <div className="app-header__toolbar" role="toolbar" aria-label="Work item view">
      <Select
        size="compact"
        aria-label="Saved facet"
        leadingIcon="facet"
        options={facetOptions}
        value={view.facet}
        triggerLabel="Saved Facet"
        onChange={(facet) => update(viewForFacet(facet, saved))}
      />
      <Select
        size="compact"
        multiple
        aria-label="Filters"
        leadingIcon="filter"
        options={FILTERS}
        value={view.filters}
        onChange={(filters) => update({ filters })}
        triggerLabel={
          <span className="home-filters">
            Filters
            {view.filters.length > 0 && (
              <span className="home-filters__count">{view.filters.length}</span>
            )}
          </span>
        }
      />
      <div className="app-header__group">
        <Select
          size="compact"
          aria-label="Sort by"
          leadingIcon="sort"
          options={SORTS}
          value={view.sortBy}
          onChange={(sortBy) => update({ sortBy })}
        />
        <Button
          variant="secondary"
          size="sm"
          icon={view.sortDir === 'asc' ? 'sort-asc' : 'sort-desc'}
          aria-label={`Sort by ${SORTS.find((s) => s.value === view.sortBy)?.label}: ${view.sortDir === 'asc' ? 'ascending' : 'descending'}`}
          onClick={() => update({ sortDir: flip(view.sortDir) })}
        />
      </div>
      <div className="app-header__group">
        <Select
          size="compact"
          aria-label="Then by date"
          leadingIcon="sort"
          options={DATE_SORTS}
          value={view.dateBy}
          onChange={(dateBy) => update({ dateBy })}
        />
        <Button
          variant="secondary"
          size="sm"
          icon={view.dateDir === 'asc' ? 'sort-asc' : 'sort-desc'}
          aria-label={`${DATE_SORTS.find((s) => s.value === view.dateBy)?.label}: ${view.dateDir === 'asc' ? 'oldest first' : 'newest first'}`}
          onClick={() => update({ dateDir: flip(view.dateDir) })}
        />
      </div>
      <Button
        variant="secondary"
        size="sm"
        icon="save"
        onClick={() => {
          setFacetName('');
          setNameError('');
          setSaving(true);
        }}
      >
        Save As
      </Button>
      <Button variant="secondary" size="sm" icon="reset" onClick={() => update(DEFAULT_VIEW)}>
        Reset
      </Button>
    </div>
  );

  return (
    <AppLayout title="Home" toolbar={toolbar}>
      <div className="home">
        {all === null ? (
          <div
            className="home__grid"
            role="status"
            aria-busy="true"
            aria-label="Loading work items"
          >
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} height={220} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="home__empty">
            <Icon name="tasks" size={32} />
            <h1 className="home__empty-title">No work items yet</h1>
            <p>Tasks show up here once a review you’re part of is published.</p>
          </div>
        ) : (
          <>
            <p className="home__count" role="status">
              Showing {Math.min(shown, visible.length)} of {visible.length} work items
            </p>
            <h1 className="visually-hidden">Work items</h1>
            {visible.length === 0 ? (
              <div className="home__empty">
                <h2 className="home__empty-title">No work items match this view</h2>
                <Button variant="secondary" icon="reset" onClick={() => update(DEFAULT_VIEW)}>
                  Reset view
                </Button>
              </div>
            ) : (
              <div className="home__grid">
                {visible.slice(0, shown).map((item) => (
                  <WorkItemCard
                    key={item.key}
                    item={item}
                    assignee={personById(item.assigneeId)}
                    author={item.comment ? personById(item.comment.authorId) : null}
                  />
                ))}
              </div>
            )}
            {visible.length > shown && (
              <Button
                variant="secondary"
                className="home__more"
                onClick={() => setShown((n) => n + PAGE_SIZE)}
              >
                Show more
              </Button>
            )}
          </>
        )}
      </div>

      <Dialog
        open={saving}
        onClose={() => setSaving(false)}
        title="Save this view"
        actions={
          <>
            <Button type="submit" form="save-facet">
              Save
            </Button>
            <Button variant="secondary" onClick={() => setSaving(false)}>
              Cancel
            </Button>
          </>
        }
      >
        <form id="save-facet" className="home__save" onSubmit={saveFacet} noValidate>
          <p>Saves the current facet, filters and sort under Saved Facet.</p>
          <Field label="Facet name" required error={nameError}>
            {(p) => (
              <TextField
                {...p}
                value={facetName}
                invalid={!!nameError}
                onChange={(e) => {
                  setFacetName(e.target.value);
                  setNameError('');
                }}
                placeholder="e.g. My open comments"
              />
            )}
          </Field>
        </form>
      </Dialog>
    </AppLayout>
  );
}
