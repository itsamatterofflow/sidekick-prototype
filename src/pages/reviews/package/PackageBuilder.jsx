// Figma: Digital Review Package Builder, "drp builder - with class folders" (5623:388655).
// Phase 1 "projects" (01 start 5623:388663, 04 projects loaded 5623:388675): Selected GENESYS
// Projects card + Add Project → Repository Explorer (5623:388667) → loading → project chips.
// Phase 2 "content" (02 data selection 5623:388679 … 05 data loaded 5623:388695): one card
// per project, Select Model Content → Model Content Selection (5623:388683) → loading →
// Preview Content / Update Content. Finish saves and returns to Review Details.
// Reached from the builder step list (Digital Review Package → Start/Edit).
import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import BuilderLayout from '../../../layouts/BuilderLayout.jsx';
import Button from '../../../components/Button/Button.jsx';
import Icon from '../../../components/Icon/Icon.jsx';
import Spinner from '../../../components/Spinner/Spinner.jsx';
import { useToast } from '../../../components/Toast/useToast.js';
import { reviews } from '../../../utils/storage.js';
import { useStorageVersion } from '../../../utils/useStorage.js';
import { formatAgo } from '../../../utils/format.js';
import { projectById } from '../../../seed/repository.js';
import NotFound from '../../system/NotFound.jsx';
import RepositoryExplorer from './RepositoryExplorer.jsx';
import ContentSelector from './ContentSelector.jsx';
import PackagePreview from './PackagePreview.jsx';
import './PackageBuilder.css';

const EMPTY = { phase: 'projects', projectIds: [], content: {} };

export default function PackageBuilder() {
  const { id } = useParams();
  useStorageVersion();
  const navigate = useNavigate();
  const toast = useToast();
  const review = reviews.get(id);
  const pkg = { ...EMPTY, ...review?.package };
  const [busy, setBusy] = useState(null); // 'projects' | projectId | 'finish'
  const [dialog, setDialog] = useState(null); // { type: 'repo' | 'content' | 'preview', projectId }

  useEffect(() => {
    document.title = 'Digital Review Package Builder · Sidekick';
  }, []);

  if (!review) return <NotFound />;
  if (review.status !== 'draft') return <Navigate to={`/reviews/${id}`} replace />;

  const save = (patch) => reviews.savePackage(id, patch);
  const withContent = pkg.projectIds.filter((p) => pkg.content[p]?.entityIds?.length);

  const addProjects = async (ids) => {
    setDialog(null);
    setBusy('projects');
    await save({ projectIds: ids, projectsSavedAt: new Date().toISOString() });
    setBusy(null);
  };

  const removeProject = async (pid) => {
    const content = { ...pkg.content };
    delete content[pid];
    await save({ projectIds: pkg.projectIds.filter((p) => p !== pid), content });
    toast.show({ title: `${projectById(pid)?.name} removed` });
  };

  const saveContent = async (pid, entityIds) => {
    setDialog(null);
    setBusy(pid);
    await save({
      content: { ...pkg.content, [pid]: { entityIds, savedAt: new Date().toISOString() } },
    });
    setBusy(null);
  };

  const finish = async () => {
    setBusy('finish');
    await save({ complete: true });
    toast.show({ title: 'Digital Review Package saved', tone: 'success' });
    navigate(`/reviews/${id}/builder`);
  };

  const actions =
    pkg.phase === 'projects' ? (
      <>
        <Button variant="secondary" disabled>
          Previous
        </Button>
        <Button
          disabled={!pkg.projectIds.length || busy === 'projects'}
          onClick={() => save({ phase: 'content' })}
        >
          Next
        </Button>
      </>
    ) : (
      <>
        <Button variant="secondary" onClick={() => save({ phase: 'projects' })}>
          Previous
        </Button>
        <Button disabled={!withContent.length} loading={busy === 'finish'} onClick={finish}>
          Finish
        </Button>
      </>
    );

  return (
    <BuilderLayout
      review={review}
      current="package"
      steps={false}
      title="Digital Review Package Builder"
      breadcrumb={{ label: 'Review Details', to: `/reviews/${id}/builder` }}
      actions={actions}
    >
      <div className="drp">
        {pkg.phase === 'projects' ? (
          <section className="drp__card" aria-labelledby="drp-projects-title">
            <div className="drp__row">
              <Icon name="folder-search" size={24} className="drp__icon" />
              <div className="drp__text">
                <h2 className="drp__name" id="drp-projects-title">
                  Selected GENESYS Projects
                </h2>
                <p className="drp__meta" aria-live="polite">
                  {busy === 'projects'
                    ? 'Saving…'
                    : pkg.projectIds.length
                      ? `Last saved ${formatAgo(pkg.projectsSavedAt)}`
                      : 'No Projects are Selected'}
                </p>
              </div>
              <Button variant="tertiary" icon="add" onClick={() => setDialog({ type: 'repo' })}>
                Add Project
              </Button>
            </div>
            {busy === 'projects' ? (
              <div className="drp__loading">
                <Spinner label="Loading projects…" />
              </div>
            ) : (
              pkg.projectIds.length > 0 && (
                <ul className="drp__chips" aria-label="Selected projects">
                  {pkg.projectIds.map((pid) => {
                    const p = projectById(pid);
                    return (
                      <li key={pid} className="drp__chip">
                        {p.restricted ? 'Unknown' : p.name}
                        <button
                          type="button"
                          className="drp__chip-remove"
                          aria-label={`Remove ${p.restricted ? 'Unknown project' : p.name}`}
                          onClick={() => removeProject(pid)}
                        >
                          <Icon name="dismiss" size={12} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )
            )}
          </section>
        ) : (
          <ul className="drp__list" aria-label="Projects in this package">
            {pkg.projectIds.map((pid) => (
              <ProjectRow
                key={pid}
                project={projectById(pid)}
                content={pkg.content[pid]}
                loading={busy === pid}
                onSelect={() => setDialog({ type: 'content', projectId: pid })}
                onPreview={() => setDialog({ type: 'preview', projectId: pid })}
              />
            ))}
          </ul>
        )}
      </div>

      <RepositoryExplorer
        open={dialog?.type === 'repo'}
        initial={pkg.projectIds}
        onClose={() => setDialog(null)}
        onConfirm={addProjects}
      />
      {dialog?.type === 'content' && (
        <ContentSelector
          open
          projectId={dialog.projectId}
          initial={pkg.content[dialog.projectId]?.entityIds || []}
          onClose={() => setDialog(null)}
          onSave={(ids) => saveContent(dialog.projectId, ids)}
        />
      )}
      {dialog?.type === 'preview' && (
        <PackagePreview
          projectId={dialog.projectId}
          entityIds={pkg.content[dialog.projectId]?.entityIds || []}
          onClose={() => setDialog(null)}
          onUpdate={() => setDialog({ type: 'content', projectId: dialog.projectId })}
        />
      )}
    </BuilderLayout>
  );
}

function ProjectRow({ project, content, loading, onSelect, onPreview }) {
  const count = content?.entityIds?.length || 0;
  const name = project.restricted ? 'Unknown' : project.name;
  let meta = count
    ? `Saved ${formatAgo(content.savedAt)} · ${count} ${count === 1 ? 'item' : 'items'}`
    : 'No data is selected';
  if (loading) meta = 'Loading content…';
  return (
    <li className="drp__card">
      <div className="drp__row">
        <Icon name="project" size={24} className="drp__icon" />
        <div className="drp__text">
          <h2 className="drp__name">{name}</h2>
          {project.restricted ? (
            <p className="drp__meta drp__meta--error">
              You don’t have permission to see the contents of this project.
            </p>
          ) : (
            <p className="drp__meta" aria-live="polite">
              {meta}
            </p>
          )}
        </div>
        <div className="drp__actions">
          {project.restricted ? (
            <Button variant="tertiary" disabled>
              Content Not Available
            </Button>
          ) : loading ? (
            <Spinner label="Loading content…" />
          ) : count ? (
            <>
              <Button variant="secondary" icon="search" onClick={onPreview}>
                Preview Content
              </Button>
              <Button variant="secondary" icon="add" onClick={onSelect}>
                Update Content
              </Button>
            </>
          ) : (
            <Button variant="tertiary" icon="add" onClick={onSelect}>
              Select Model Content
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}
