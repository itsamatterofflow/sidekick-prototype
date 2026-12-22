// Not in Figma: "Preview Content" (05 data loaded, 5623:388695) opens a read-only list of the
// project's chosen content, grouped by folder, with Update Content.
// Props: projectId, entityIds, onClose(), onUpdate().
import Button from '../../../components/Button/Button.jsx';
import Dialog from '../../../components/Dialog/Dialog.jsx';
import { projectModel } from '../../../seed/repository.js';

export default function PackagePreview({ projectId, entityIds, onClose, onUpdate }) {
  const model = projectModel(projectId);
  const ids = new Set(entityIds);
  const folders = model.groups
    .flatMap((g) => g.folders.map((f) => ({ ...f, group: g.label })))
    .map((f) => ({ ...f, entities: f.entities.filter((e) => ids.has(e.id)) }))
    .filter((f) => f.entities.length);
  return (
    <Dialog
      open
      onClose={onClose}
      title={model.label}
      size="md"
      dismissible
      className="drp-dialog"
      actions={
        <>
          <Button onClick={onClose}>Done</Button>
          <Button variant="secondary" icon="add" onClick={onUpdate}>
            Update Content
          </Button>
        </>
      }
    >
      <p className="drp-preview__lead">
        {entityIds.length} {entityIds.length === 1 ? 'item' : 'items'} in the Digital Review Package
      </p>
      {folders.map((f) => (
        <section key={f.id} className="drp-preview__group" aria-label={`${f.group}: ${f.label}`}>
          <h3 className="drp-preview__title">
            {f.label} <span>· {f.group}</span>
          </h3>
          <ul className="drp-preview__list">
            {f.entities.map((e) => (
              <li key={e.id}>{e.label}</li>
            ))}
          </ul>
        </section>
      ))}
    </Dialog>
  );
}
