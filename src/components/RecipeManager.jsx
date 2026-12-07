import { useEffect, useRef, useState } from 'react';
import { Button, Heading, TextField, toast } from '@plop-ui/react';
import { recipeCopy } from '../locales.js';
import { captureRecipe, readRecipes, writeRecipes } from '../recipes.js';

export default function RecipeManager({ locale, workspaces, negativePrompts, onLoad, onOpenChange }) {
  const text = recipeCopy[locale];
  const dialog = useRef(null);
  const nameInput = useRef(null);
  const renameInput = useRef(null);
  const [recipes, setRecipes] = useState([]);
  const [name, setName] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameName, setRenameName] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  function cancelRename() {
    setRenamingId(null);
    setRenameName('');
    setError('');
  }

  useEffect(() => {
    if (renamingId === null) return;
    renameInput.current?.focus();
    renameInput.current?.select();
  }, [renamingId]);

  function openDialog() {
    setName('');
    cancelRename();
    setDeletingId(null);
    try {
      setRecipes(readRecipes());
    } catch {
      setRecipes([]);
      setError('readError');
    }
    dialog.current.showModal();
    onOpenChange(true);
    nameInput.current.focus();
  }

  function save(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('nameRequired');
      nameInput.current.focus();
      return;
    }
    try {
      const current = readRecipes();
      if (current.some(recipe => recipe.name === trimmedName)) {
        setRecipes(current);
        setError('duplicate');
        nameInput.current.focus();
        return;
      }
      const now = new Date().toISOString();
      const next = [{
        id: Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
        name: trimmedName,
        createdAt: now,
        updatedAt: now,
        modules: captureRecipe(workspaces, negativePrompts, locale),
      }, ...current];
      writeRecipes(next);
      setRecipes(next);
      setName('');
      setError('');
      toast.success(text.saved(trimmedName), { buddy: true });
    } catch {
      setError('writeError');
    }
  }

  function load(id) {
    try {
      const current = readRecipes();
      setRecipes(current);
      const recipe = current.find(entry => entry.id === id);
      if (!recipe) {
        setError('missing');
        return;
      }
      onLoad(recipe);
      dialog.current.close();
      toast.success(text.loaded(recipe.name));
    } catch {
      setError('readError');
    }
  }

  function rename(recipe) {
    setError('');
    setDeletingId(null);
    setRenamingId(recipe.id);
    setRenameName(recipe.name);
  }

  function saveRename(event, id) {
    event.preventDefault();
    const trimmedName = renameName.trim();
    if (!trimmedName) return;
    try {
      const current = readRecipes();
      setRecipes(current);
      if (!current.some(recipe => recipe.id === id)) {
        cancelRename();
        setError('missing');
        return;
      }
      if (current.some(recipe => recipe.name === trimmedName && recipe.id !== id)) {
        setError('duplicate');
        renameInput.current.focus();
        return;
      }
      const next = current.map(recipe => recipe.id === id ? {
        ...recipe,
        name: trimmedName,
        updatedAt: new Date().toISOString(),
      } : recipe);
      writeRecipes(next);
      setRecipes(next);
      cancelRename();
      toast.success(text.renamed(trimmedName), { buddy: true });
    } catch {
      setError('writeError');
    }
  }

  function remove(recipe) {
    try {
      const current = readRecipes();
      const next = current.filter(entry => entry.id !== recipe.id);
      if (current.length === next.length) {
        setRecipes(current);
        setDeletingId(null);
        setError('missing');
        return;
      }
      writeRecipes(next);
      setRecipes(next);
      setDeletingId(null);
      setError('');
      toast.success(text.deleted(recipe.name), { buddy: true });
      nameInput.current.focus();
    } catch {
      setError('writeError');
    }
  }

  return (
    <>
      <Button size="sm" variant="mint" aria-haspopup="dialog" onClick={openDialog}>{text.open}</Button>
      <dialog ref={dialog} className="recipe-dialog" aria-labelledby="recipe-title" onClose={() => onOpenChange(false)}>
        <div className="stack">
          <div className="inline-items recipe-row">
            <Heading level={2} id="recipe-title">{text.title}</Heading>
            <Button size="sm" variant="plain" onClick={() => dialog.current.close()}>{text.close}</Button>
          </div>
          <form className="recipe-save-form" onSubmit={save}>
            <TextField
              className="recipe-name-field"
              ref={nameInput}
              label={text.name}
              value={name}
              placeholder={text.namePlaceholder}
              maxLength={60}
              required
              aria-label={text.name}
              onChange={event => setName(event.target.value)}
            />
            <Button type="submit" size="sm" variant="ink" disabled={!name.trim()}>{text.save}</Button>
          </form>
          <section className="stack saved-recipes" aria-labelledby="saved-recipes-title">
            <Heading level={3} id="saved-recipes-title">{text.list}</Heading>
            {recipes.length ? (
              <ul className="recipe-list">
                {recipes.map(recipe => (
                  <li className="inline-items recipe-row" key={recipe.id}>
                    {renamingId === recipe.id ? (
                      <form className="recipe-rename-form" onSubmit={event => saveRename(event, recipe.id)}>
                        <TextField
                          className="recipe-name-field"
                          ref={renameInput}
                          label={text.renameLabel}
                          value={renameName}
                          placeholder={text.renamePlaceholder}
                          maxLength={60}
                          required
                          aria-label={text.renameLabel}
                          onChange={event => setRenameName(event.target.value)}
                        />
                        <Button type="submit" size="sm" variant="ink" disabled={!renameName.trim()}>{text.saveName}</Button>
                        <Button size="sm" variant="plain" onClick={cancelRename}>{text.cancel}</Button>
                      </form>
                    ) : (
                      <>
                        <strong>{deletingId === recipe.id ? text.confirm(recipe.name) : recipe.name}</strong>
                        {deletingId === recipe.id ? (
                          <div className="inline-items">
                            <Button size="sm" variant="tomato" onClick={() => remove(recipe)}>{text.confirmDelete}</Button>
                            <Button size="sm" variant="plain" onClick={() => setDeletingId(null)}>{text.cancel}</Button>
                          </div>
                        ) : (
                          <div className="inline-items">
                            <Button size="sm" variant="plain" aria-label={text.action(text.load, recipe.name)} onClick={() => load(recipe.id)}>{text.load}</Button>
                            <Button size="sm" variant="plain" aria-label={text.action(text.rename, recipe.name)} onClick={() => rename(recipe)}>{text.rename}</Button>
                            <Button size="sm" variant="plain" aria-label={text.action(text.remove, recipe.name)} onClick={() => setDeletingId(recipe.id)}>{text.remove}</Button>
                          </div>
                        )}
                      </>
                    )}
                  </li>
                ))}
              </ul>
            ) : error !== 'readError' && <p>{text.empty}</p>}
          </section>
          {error && <p role="alert">{text[error]}</p>}
        </div>
      </dialog>
    </>
  );
}
