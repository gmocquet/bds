'use strict';
(() => {
  const button = document.querySelector('#go');
  function report(title, info, ok = false) {
    document.querySelector('#phase').textContent = title;
    document.querySelector('#info').textContent = info;
    document.querySelector('section').classList.toggle('ok', ok);
  }
  if (!window.showDirectoryPicker) {
    button.hidden = true;
    report('Ouvre cette page dans Chrome ou Edge', 'Ce navigateur ne permet pas de choisir un dossier à modifier. La mise à jour manuelle est aussi disponible ci-dessous.');
    document.querySelector('#manual').open = true;
    return;
  }
  const main = ['index.html', 'lire.html', 'settings.html', 'analyse.html', 'family.js'];
  const files = ['Adulte.html', 'Parents.html', 'LIRE.txt', ...main, ...main.map(f => 'enfant/' + f),
    'credits.txt', 'studio.js', 'compose.js', 'liseuse.js'];
  const resolve = async (dir, path, create = false) => {
    const parts = path.split('/');
    const name = parts.pop();
    for (const part of parts) dir = await dir.getDirectoryHandle(part, {create});
    return dir.getFileHandle(name, {create});
  };
  async function read(dir, path) {
    const handle = await resolve(dir, path);
    return (await handle.getFile()).text();
  }
  async function write(dir, path, text) {
    const handle = await resolve(dir, path, true);
    const stream = await handle.createWritable();
    try {
      await stream.write(text);
      await stream.close();
    } catch (error) {
      await stream.abort().catch(() => {});
      throw error;
    }
    if (await read(dir, path) !== text) throw Error('Vérification impossible pour ' + path);
  }
  async function checkAlbum(dir, path, length) {
    const source = await read(dir, path + 'album.js');
    const data = source.split('window.BOOK=')[1]?.trim().replace(/;$/, '');
    return data && JSON.parse(data).pages?.length === length &&
      (await read(dir, path + 'index.html')).includes('data-offline');
  }
  button.onclick = async () => {
    let dir, backupName, step = 'choose';
    const old = new Map(), modified = [];
    button.disabled = true;
    try {
      dir = await window.showDirectoryPicker({mode:'readwrite', startIn:'downloads', id:'bd-famille'});
      step = 'check';
      report('Vérification du dossier', 'Recherche des deux livres et de leurs fichiers de lecture…');
      if (!await checkAlbum(dir, '', 216) || !await checkAlbum(dir, 'enfant/', 76)) throw Error('pack');
      step = 'get';
      const response = await fetch('fichiers.json', {cache:'no-store'});
      if (!response.ok) throw Error('correctif');
      const update = await response.json();
      if (files.some(k => typeof update[k] !== 'string' || !update[k].length)) throw Error('correctif');
      step = 'read';
      for (const path of files) {
        try {
          const content = await read(dir, path);
          if (content !== update[path]) old.set(path, content);
        } catch (e) {
          if (e.name !== 'NotFoundError') throw e;
          old.set(path, null);
        }
      }
      if (old.size) {
        step = 'copy';
        backupName = 'Sauvegarde-BD-' + Date.now();
        report('Sauvegarde', 'Copie des anciens fichiers dans ' + backupName + '…');
        const backup = await dir.getDirectoryHandle(backupName, {create:true});
        for (const [path, content] of old) if (content !== null) await write(backup, path, content);
        step = 'update';
        for (const path of old.keys()) {
          report('Mise à jour', 'Fichier ' + (modified.length + 1) + ' sur ' + old.size);
          modified.push(path);
          await write(dir, path, update[path]);
        }
      }
      step = 'verify';
      for (const path of files) if (await read(dir, path) !== update[path]) throw Error('vérification');
      report(old.size ? 'Mise à jour vérifiée' : 'Ton pack est à jour',
        'Les ' + files.length + ' fichiers ont été vérifiés. Ouvre Adulte.html dans ' + (dir.name || 'Pack-famille') +
        ' puis essaie les boutons Enfant et Adulte.' + (backupName ? ' Copie précédente dans ' + backupName + '.' : ''), true);
      button.textContent = 'Vérifier à nouveau';
    } catch (e) {
      if (modified.length) {
        let restored = true;
        for (const path of modified.reverse()) {
          try {
            if (old.get(path) !== null) await write(dir, path, old.get(path));
            else await dir.removeEntry(path);
          } catch { restored = false; }
        }
        report('Mise à jour interrompue', restored ? 'Les fichiers précédents ont été rétablis.' :
          'Restauration incomplète. Les originaux sont dans ' + backupName + '.');
      } else {
        const messages = {
          choose: e.name === 'AbortError' ? 'Tu peux sélectionner le dossier quand tu veux.' : 'Autorise les modifications dans Chrome ou Edge sur ordinateur.',
          check: 'Choisis le dossier décompressé Pack-famille qui contient index.html et le sous-dossier enfant.',
          get: 'Impossible de charger le correctif. Vérifie ta connexion et réessaie.',
          read: 'Vérifie les droits de lecture du dossier.',
          copy: 'La sauvegarde a échoué. Vérifie l’espace libre et les droits d’écriture.',
          verify: 'Impossible de vérifier le pack. Réessaie.'
        };
        report('Livre inchangé', messages[step]);
      }
    } finally { button.disabled = false; }
  };
})();
