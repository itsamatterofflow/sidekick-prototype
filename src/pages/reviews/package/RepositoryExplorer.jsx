// Figma: "Repository Explorer" modal (5623:388667): search + folder tree of GENESYS projects.
// Not in Figma: check marks for chosen projects and the Cancel / Add footer (the story says
// "selects which project … and Next").
// Search matches project or folder names (a folder match shows all its projects).
// Props: open, initial (project ids already in the package), onClose(), onConfirm(ids).
import { useMemo, useState } from 'react';
import Button from '../../../components/Button/Button.jsx';
import Dialog from '../../../components/Dialog/Dialog.jsx';
import TextField from '../../../components/TextField/TextField.jsx';
import Tree from '../../../components/Tree/Tree.jsx';
import { REPOSITORY } from '../../../seed/repository.js';

export default function RepositoryExplorer({ open, initial, onClose, onConfirm }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Repository Explorer"
      size="lg"
      dismissible
      className="drp-dialog"
    >
      {open && <Explorer initial={initial} onClose={onClose} onConfirm={onConfirm} />}
    </Dialog>
  );
}

function Explorer({ initial, onClose, onConfirm }) {
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState(() => new Set(initial));
  const [open, setOpen] = useState(() => new Set());

  const q = query.trim().toLowerCase();
  const items = useMemo(
    () =>
      REPOSITORY.map((f) => ({
        id: f.id,
        label: f.name,
        icon: 'folder',
        children: f.projects
          .filter((p) => !q || f.name.toLowerCase().includes(q) || p.name.toLowerCase().includes(q))
          .map((p) => ({
            id: p.id,
            label: p.name,
            icon: 'project',
            selectable: true,
            hint: p.restricted ? 'No access' : undefined,
          })),
      })).filter((f) => !q || f.children.length),
    [q],
  );
  // While searching, every folder with a match is open.
  const expanded = q ? new Set(items.map((f) => f.id)) : open;

  const toggle = (id) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const select = (item) =>
    setChosen((s) => {
      const n = new Set(s);
      if (n.has(item.id)) n.delete(item.id);
      else n.add(item.id);
      return n;
    });

  // Keep repository order so chips read the same way as the tree.
  const ordered = REPOSITORY.flatMap((f) => f.projects.map((p) => p.id)).filter((id) =>
    chosen.has(id),
  );

  return (
    <div className="drp-explorer">
      <TextField
        type="search"
        leadingIcon="search"
        placeholder="Search for a project"
        aria-label="Search for a project"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="drp-explorer__tree">
        <Tree
          label="GENESYS projects"
          items={items}
          expanded={expanded}
          onToggle={toggle}
          selected={chosen}
          onSelect={select}
          multiselectable
          emptyText={`No projects match “${query}”`}
        />
      </div>
      <div className="drp-dialog__footer">
        <span className="drp-dialog__count" aria-live="polite">
          {ordered.length} selected
        </span>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={!ordered.length} onClick={() => onConfirm(ordered)}>
          {ordered.length ? `Add ${ordered.length === 1 ? 'project' : 'projects'}` : 'Add'}
        </Button>
      </div>
    </div>
  );
}
