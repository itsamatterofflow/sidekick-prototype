// Figma: "Data Review Package" picker for a Model Review task (5623:396816): Search Entities,
// Classic / Containment / Packages tabs, Project Explorer + Project Browser, Views list, "Add
// Entity View to Review Task" and Add Review Object. It offers only what this review's Digital
// Review Package holds. Not in Figma: the empty state that links to the DRP builder; view
// Preview thumbnails are left out (no diagram renders in the prototype).
// Props: review, value (object id), onClose(), onChoose(id).
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import Button from '../../../components/Button/Button.jsx';
import Dialog from '../../../components/Dialog/Dialog.jsx';
import SelectableList from '../../../components/SelectableList/SelectableList.jsx';
import Tabs from '../../../components/Tabs/Tabs.jsx';
import TextField from '../../../components/TextField/TextField.jsx';
import Tree from '../../../components/Tree/Tree.jsx';
import { projectById, projectModel } from '../../../seed/repository.js';
import '../package/PackageBuilder.css';

const TABS = [
  { key: 'classic', label: 'Classic' },
  { key: 'containment', label: 'Containment' },
  { key: 'packages', label: 'Packages' },
];

export default function ReviewObjectPicker({ review, value, onClose, onChoose }) {
  const pkg = review.package;
  // Package content as models filtered to the chosen entities.
  const models = useMemo(() => {
    const out = [];
    (pkg?.projectIds || []).forEach((pid) => {
      const ids = new Set(pkg.content?.[pid]?.entityIds || []);
      if (!ids.size || projectById(pid)?.restricted) return;
      const m = projectModel(pid);
      const groups = m.groups
        .map((g) => ({
          ...g,
          folders: g.folders
            .map((f) => ({ ...f, entities: f.entities.filter((e) => ids.has(e.id)) }))
            .filter((f) => f.entities.length),
        }))
        .filter((g) => g.folders.length);
      out.push({ ...m, groups });
    });
    return out;
  }, [pkg]);

  const [tab, setTab] = useState('classic');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState(value || '');
  const classFolders = models.flatMap((m) =>
    m.groups.filter((g) => g.id.endsWith(':classes')).flatMap((g) => g.folders),
  );
  const [folderId, setFolderId] = useState(
    () =>
      (value && classFolders.find((f) => f.entities.some((e) => e.id === value))?.id) ||
      classFolders[0]?.id ||
      null,
  );
  const [expanded, setExpanded] = useState(
    () => new Set(models.flatMap((m) => [m.id, ...m.groups.map((g) => g.id)])),
  );

  const q = query.trim().toLowerCase();
  const match = (e) => !q || e.label.toLowerCase().includes(q);
  const folder = classFolders.find((f) => f.id === folderId);
  const projectId = folderId?.split(':')[0];
  const entities = (folder?.entities || []).filter(match);
  const views = (models.find((m) => m.id === projectId)?.groups || [])
    .filter((g) => g.id.endsWith(':views'))
    .flatMap((g) => g.folders.flatMap((f) => f.entities))
    .filter(match);

  const treeItems = models.map((m) => ({
    id: m.id,
    label: m.label,
    icon: 'project',
    children: m.groups
      .filter((g) => g.id.endsWith(':classes'))
      .map((g) => ({
        id: g.id,
        label: g.label,
        icon: g.icon,
        children: g.folders.map((f) => ({
          id: f.id,
          label: f.label,
          icon: 'folder',
          selectable: true,
          hint: String(f.entities.length),
        })),
      })),
  }));

  const pick = (set) => {
    const [only] = [...set].filter((x) => x !== picked);
    setPicked(only || '');
  };
  const pickedSet = new Set(picked ? [picked] : []);

  return (
    <Dialog
      open
      onClose={onClose}
      title="Data Review Package"
      size="lg"
      dismissible
      className="drp-dialog"
    >
      {models.length === 0 ? (
        <div className="rop__empty">
          <p>
            This review’s Digital Review Package has no model content yet. Add projects and content
            there first, then choose a review object here.
          </p>
          <Button as={Link} to={`/reviews/${review.id}/builder/package`} variant="tertiary">
            Open Digital Review Package Builder
          </Button>
        </div>
      ) : (
        <div className="rop">
          <TextField
            type="search"
            leadingIcon="search"
            placeholder="Search Entities"
            aria-label="Search entities"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Tabs label="Selection mode" tabs={TABS} value={tab} onChange={setTab}>
            {tab === 'classic' ? (
              <div className="drp-select">
                <div className="drp-select__side">
                  <div className="drp-select__box">
                    <p className="drp-select__box-title">Project Explorer</p>
                    <div className="drp-select__tree">
                      <Tree
                        label="Package project explorer"
                        items={treeItems}
                        expanded={expanded}
                        onToggle={(tid) =>
                          setExpanded((s) => {
                            const n = new Set(s);
                            if (n.has(tid)) n.delete(tid);
                            else n.add(tid);
                            return n;
                          })
                        }
                        selected={new Set(folderId ? [folderId] : [])}
                        onSelect={(item) => setFolderId(item.id)}
                      />
                    </div>
                  </div>
                  <div className="drp-select__box">
                    <SelectableList
                      single
                      title="Project Browser"
                      items={entities}
                      selected={pickedSet}
                      onChange={pick}
                      emptyText={q ? `No entities match “${query}”` : 'Choose a folder above.'}
                    />
                  </div>
                </div>
                <div className="drp-select__side">
                  <div className="drp-select__box rop__views">
                    <SelectableList
                      single
                      title="Views"
                      items={views}
                      selected={pickedSet}
                      onChange={pick}
                      emptyText="No views from this project are in the package."
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="drp-select__soon">
                {tab === 'containment' ? 'Containment' : 'Packages'} browsing is coming later. Use
                Classic to choose an entity or view.
              </p>
            )}
          </Tabs>
          <div className="drp-dialog__footer">
            <span className="drp-dialog__count">Add Entity View to Review Task</span>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button disabled={!picked} onClick={() => onChoose(picked)}>
              Add Review Object
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
