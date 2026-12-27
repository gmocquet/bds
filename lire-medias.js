'use strict';
// Les illustrations et les voix sont aussi les données du pack hors ligne.
// On lit uniquement le bloc contenant le fichier demandé. Aucune exécution
// de script téléchargé, seules les données JSON sont décodées.
window.lireMedia = (() => {
  const blocks = new Map(), pending = new Map();
  const recent = new Map();
  function fetchBlock(hash) {
    if (blocks.has(hash)) {
      const current = blocks.get(hash);
      blocks.delete(hash);
      blocks.set(hash, current);
      return current;
    }
    const request = fetch('pack-famille/blocs/' + hash + '.bin').then(response => {
      if (!response.ok) throw new Error('Média indisponible (' + response.status + ')');
      return response.blob();
    }).catch(error => {
      if (blocks.get(hash) === request) blocks.delete(hash);
      throw error;
    });
    if (blocks.size >= 12) blocks.delete(blocks.keys().next().value);
    blocks.set(hash, request);
    return request;
  }

  async function decode(path) {
    const entry = window.MEDIAS[path];
    if (!entry) throw new Error('Média absent de l’index ' + path);
    const [hash, offset, length] = entry;
    const blob = await fetchBlock(hash);
    if (blob.size < offset + length) throw new Error('Bloc incomplet');
    const stream = blob.slice(offset, offset + length).stream()
      .pipeThrough(new DecompressionStream('deflate-raw'));
    const text = await new Response(stream).text();
    const [type, ...ids] = path.slice(0, -3).split('/');
    const key = ids.join('-');
    const name = {audio:'SON', decor:'DECOR', art:'ENCRES'}[type];
    const prefix = 'window.' + name + '[' + (type === 'audio' ? key : JSON.stringify(key)) + ']=';
    if (!text.startsWith(prefix)) throw new Error('Média inattendu ' + path);
    const data = JSON.parse(text.slice(prefix.length).trim().replace(/;$/, ''));
    if (type !== 'art') {
      window[name][key] = data;
      recent.set(path, [name, key]);
      if (recent.size > 24) {
        const first = recent.keys().next().value;
        const [collection, id] = recent.get(first);
        delete window[collection][id];
        recent.delete(first);
      }
    }
    return data;
  }

  return function load(path) {
    if (recent.has(path)) {
      const item = recent.get(path);
      recent.delete(path);
      recent.set(path, item);
      return Promise.resolve(window[item[0]][item[1]]);
    }
    if (!pending.has(path)) pending.set(path, decode(path).finally(() => pending.delete(path)));
    return pending.get(path);
  };
})();
