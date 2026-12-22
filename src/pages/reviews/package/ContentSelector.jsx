// Figma: Model Content Selection modal, Classic mode (02 modal 5623:388683, 03 selection
// 5623:388687). Source: Project Explorer (class folders + independent views) and Project
// Browser (entities of the chosen folder, Select All). Add Entities moves them to Target,
// which shows the same tree with parents included; Remove Entities moves them back.
// Containment and Packages tabs are other Figma flows (5623:388755, 7914:36676): "coming
// later" here. Not in Figma: the Cancel / Save footer.
// Props: open, projectId, initial (entity ids), onClose(), onSave(ids).
import { useMemo, useState } from 'react';
import Button from '../../../components/Button/Button.jsx';
import Dialog from '../../../components/Dialog/Dialog.jsx';
import SelectableList from '../../../components/SelectableList/SelectableList.jsx';
import Tabs from '../../../components/Tabs/Tabs.jsx';
import Tree from '../../../components/Tree/Tree.jsx';
import { projectModel } from '../../../seed/repository.js';

const TABS = [
  { key: 'classic', label: 'Classic' },
  { key: 'containment', label: 'Containment' },
  { key: 'packages', label: 'Packages' },
];

// Tree items for a model, keeping only folders with entities that pass `keep`.
function treeItems(model, keep) {
  const groups = model.groups
    .map((g) => ({
      id: g.id,
      label: g.label,
      icon: g.icon,
      children: g.folders
        .filter((f) => f.entities.some(keep))
        .map((f) => ({
          id: f.id,
          label: f.label,
          icon: 'folder',
          selectable: true,
          hint: String(f.entities.filter(keep).length),
        })),
    }))
    .filter((g) => g.children.length);
  return groups.length
    ? [{ id: model.id, label: model.label, icon: 'project', children: groups }]
    : [];
}

export default function ContentSelector({ open, projectId, initial, onClose, onSave }) {
  const model = useMemo(() => projectModel(projectId), [projectId]);
  const [tab, setTab] = useState('classic');
  const [target, setTarget] = useState(() => new Set(initial));
  const allOpen = useMemo(() => new Set([model.id, ...model.groups.map((g) => g.id)]), [model]);
  const [srcOpen, setSrcOpen] = useState(allOpen);
  const [tgtOpen, setTgtOpen] = useState(allOpen);
  const firstFolder = model.groups[0].folders[0].id;
  const [srcFolder, setSrcFolder] = useState(firstFolder);
  const [tgtFolder, setTgtFolder] = useState(null);
  const [srcPicked, setSrcPicked] = useState(() => new Set());
  const [tgtPicked, setTgtPicked] = useState(() => new Set());

  const folders = model.groups.flatMap((g) => g.folders);
  const folderOf = (fid) => folders.find((f) => f.id === fid);
  const inTarget = (e) => target.has(e.id);
  const srcItems = treeItems(model, (e) => !inTarget(e));
  const tgtItems = treeItems(model, inTarget);
  const srcList = (folderOf(srcFolder)?.entities || []).filter((e) => !inTarget(e));
  const tgtFolderLive = folderOf(tgtFolder)?.entities.some(inTarget)
    ? tgtFolder
    : folders.find((f) => f.entities.some(inTarget))?.id;
  const tgtList = (folderOf(tgtFolderLive)?.entities || []).filter(inTarget);

  const toggler = (set) => (id) =>
    set((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const add = () => {
    setTarget((t) => new Set([...t, ...srcPicked]));
    setTgtFolder(srcFolder);
    setSrcPicked(new Set());
  };
  const remove = () => {
    setTarget((t) => new Set([...t].filter((x) => !tgtPicked.has(x))));
    setTgtPicked(new Set());
  };

  // Keep model order when saving.
  const ordered = folders.flatMap((f) => f.entities.map((e) => e.id)).filter((x) => target.has(x));
  const visiblePicked = (picked, list) => list.filter((e) => picked.has(e.id)).length;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Select Model Content: ${model.label}`}
      size="lg"
      dismissible
      className="drp-dialog"
    >
      <Tabs label="Selection mode" tabs={TABS} value={tab} onChange={setTab}>
        {tab === 'classic' ? (
          <div className="drp-select">
            <section className="drp-select__side" aria-labelledby="drp-src">
              <h3 className="drp-select__title" id="drp-src">
                Source
              </h3>
              <div className="drp-select__box">
                <p className="drp-select__box-title">Project Explorer</p>
                <div className="drp-select__tree">
                  <Tree
                    label="Source project explorer"
                    items={srcItems}
                    expanded={srcOpen}
                    onToggle={toggler(setSrcOpen)}
                    selected={new Set([srcFolder])}
                    onSelect={(item) => {
                      setSrcFolder(item.id);
                      setSrcPicked(new Set());
                    }}
                    emptyText="Everything in this project is in the target."
                  />
                </div>
              </div>
              <div className="drp-select__box">
                <SelectableList
                  title="Project Browser"
                  items={srcList}
                  selected={srcPicked}
                  onChange={setSrcPicked}
                  emptyText="Choose a folder above."
                />
              </div>
              <div>
                <Button
                  variant="secondary"
                  disabled={!visiblePicked(srcPicked, srcList)}
                  onClick={add}
                >
                  Add Entities
                </Button>
              </div>
            </section>
            <section className="drp-select__side" aria-labelledby="drp-tgt">
              <h3 className="drp-select__title" id="drp-tgt">
                Target
              </h3>
              <div className="drp-select__box">
                <p className="drp-select__box-title">Project Explorer</p>
                <div className="drp-select__tree">
                  <Tree
                    label="Target project explorer"
                    items={tgtItems}
                    expanded={tgtOpen}
                    onToggle={toggler(setTgtOpen)}
                    selected={new Set(tgtFolderLive ? [tgtFolderLive] : [])}
                    onSelect={(item) => {
                      setTgtFolder(item.id);
                      setTgtPicked(new Set());
                    }}
                    emptyText="Nothing added yet."
                  />
                </div>
              </div>
              <div className="drp-select__box">
                <SelectableList
                  title="Browser"
                  items={tgtList}
                  selected={tgtPicked}
                  onChange={setTgtPicked}
                  emptyText="Add entities from the source."
                />
              </div>
              <div className="drp-select__end">
                <Button
                  variant="secondary"
                  disabled={!visiblePicked(tgtPicked, tgtList)}
                  onClick={remove}
                >
                  Remove Entities
                </Button>
              </div>
            </section>
          </div>
        ) : (
          <p className="drp-select__soon">
            {tab === 'containment' ? 'Containment' : 'Packages'} selection is coming later. Use
            Classic to choose class folders and views.
          </p>
        )}
      </Tabs>
      <div className="drp-dialog__footer">
        <span className="drp-dialog__count" aria-live="polite">
          {ordered.length} in target
        </span>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={!ordered.length && !initial.length} onClick={() => onSave(ordered)}>
          Save content
        </Button>
      </div>
    </Dialog>
  );
}
