'use strict'
const $ = selector => document.querySelector(selector)
const shelf = $('#shelf'), dialog = $('dialog'), view = $('#view'), query = $('#query')
const editions = window.CATALOGUE.flatMap(book => book.editions.map(ed => ({
  ...ed, book, key: book.slug + '/' + ed.id, root: 'bds/livres/' + book.slug + '/'
})))
const node = (tag, text, cls) => {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  if (cls) el.className = cls
  return el
}
const icon = name => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#' + name)
  svg.append(use)
  svg.setAttribute('aria-hidden', 'true')
  return svg
}
function get(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
function save(key, val) {
  try { localStorage.setItem(key, val) } catch {}
}
const label = (button, title) => {
  button.title = title
  button.setAttribute('aria-label', title)
}
const fold = txt => txt.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim()
const saved = get('bds.favoris', [])
const favorites = new Set(editions.filter(e => Array.isArray(saved) && saved.includes(e.key)).map(e => e.key))
let onlySaved = false
let step = null

function theme() {
  const night = document.documentElement.dataset.theme === 'nuit'
  const toggle = $('#theme')
  toggle.replaceChildren(icon(night ? 'sun' : 'moon'))
  toggle.setAttribute('aria-pressed', night)
  toggle.title = night ? 'Passer au thème clair' : 'Passer au thème sombre'
}
$('#theme').onclick = () => {
  const root = document.documentElement
  root.dataset.theme = root.dataset.theme === 'nuit' ? 'jour' : 'nuit'
  save('bds.theme', root.dataset.theme)
  theme()
}
function reader(ed, n) {
  return ed.root + ed.lecture + (n ? '?livre=1&page=' + n : '?lecture=1')
}
function article(ed) {
  const card = $('#album').content.firstElementChild.cloneNode(true)
  const part = css => card.querySelector(css)
  card.dataset.id = ed.id
  card.style.setProperty('--art', ed.couleur)
  part('.scene').src = ed.root + ed.scene
  part('.poster img').src = ed.root + ed.couverture
  part('.age').textContent = ed.public
  part('.pages').textContent = ed.pages + ' pages'
  part('.audio span').textContent = ed.audio === 'Français' ? 'Audio FR' : ed.audio
  part('.detail').textContent = ed.titre
  part('.detail').href = ed.root + ed.accueil
  part('.detail').title = 'Sommaire et réglages'
  part('.author').textContent = (ed.titre === ed.book.titre ? '' : 'D’après ') + ed.book.auteur + '  ·  Roman de ' + ed.book.annee
  part('.blurb').textContent = ed.resume
  const mark = part('.mark')
  const sync = () => {
    const on = favorites.has(ed.key)
    mark.setAttribute('aria-pressed', on)
    label(mark, (on ? 'Retirer des favoris · ' : 'Ajouter aux favoris · ') + ed.titre)
    $('#saved b').textContent = favorites.size
  }
  sync()
  mark.onclick = () => {
    if (favorites.has(ed.key)) favorites.delete(ed.key)
    else favorites.add(ed.key)
    save('bds.favoris', JSON.stringify([...favorites]))
    sync()
    if (onlySaved) {
      display()
      ;($('#shelf .mark') || $('#empty button')).focus()
    }
  }
  const pos = get(ed.progression, {})
  const resume = Number.isInteger(pos.n) && pos.n > 1 && pos.n <= ed.pages && !pos.finished
  const read = part('.read')
  read.href = reader(ed, resume ? null : 1)
  if (resume) part('.read span').textContent = 'Suite p. ' + pos.n
  label(read, resume ? 'Reprendre ' + ed.titre + ' page ' + pos.n : 'Lire ' + ed.titre)
  for (const selector of ['.poster', '.peek']) {
    label(part(selector), 'Feuilleter ' + ed.titre)
    part(selector).onclick = () => preview(ed)
  }
  part('.context span').textContent = 'En ' + ed.book.horizon
  part('.context').onclick = () => essay(ed)
  return card
}
function display() {
  const words = fold(query.value).split(' ')
  const matches = editions.filter(ed => {
    if (onlySaved && !favorites.has(ed.key)) return false
    const haystack = fold([ed.titre, ed.book.titre, ed.book.auteur, ed.book.annee, ed.public, ed.resume, ...ed.themes].join(' '))
    return words.every(w => haystack.includes(w))
  })
  shelf.replaceChildren(...matches.map(article))
  $('#empty').hidden = matches.length > 0
  $('#empty h2').textContent = onlySaved && !favorites.size ? 'Aucun favori pour le moment' : 'Aucun album trouvé'
  $('#count').textContent = matches.length + (matches.length > 1 ? ' albums' : ' album')
  $('#saved').setAttribute('aria-pressed', onlySaved)
  $('#saved b').textContent = favorites.size
}
function modal(mode, title) {
  step = null
  dialog.dataset.view = mode
  $('#modalHeading').textContent = title
  view.replaceChildren()
  dialog.showModal()
  dialog.scrollTop = 0
}
function preview(ed) {
  modal('peek', ed.titre)
  const frame = node('iframe')
  frame.tabIndex = -1
  const pager = node('div', null, 'pager')
  const prev = node('button', null, 'round'), next = node('button', null, 'round')
  const page = node('span'), go = node('a', 'Lire ici', 'primary')
  page.setAttribute('role','status')
  label(prev, 'Extrait précédent')
  label(next, 'Extrait suivant')
  prev.append(icon('next'))
  next.append(icon('next'))
  pager.append(prev, page, next, go)
  view.append(frame, pager)
  let i = 0
  step = delta => {
    const index = i + delta
    if (index < 0 || index >= ed.extraits.length) return
    i = index
    const n = ed.extraits[i]
    frame.title = ed.titre + ' · page ' + n
    frame.src = ed.root + ed.apercu + '?page=' + n
    go.href = reader(ed, n)
    page.textContent = 'P. ' + n + ' / ' + ed.pages
    prev.disabled = i === 0
    next.disabled = i === ed.extraits.length - 1
  }
  prev.onclick = () => step(-1)
  next.onclick = () => step(1)
  step(0)
}
function essay(ed) {
  modal('essay', ed.titre)
  view.append(node('p', 'Relire en ' + ed.book.horizon + '   /   ' + ed.public, 'tag'), node('p', ed.question, 'question'))
  for (const angle of ed.angles) {
    const link = node('a', 'Lire la scène p. ' + angle.page + ' →', 'sceneLink')
    link.href = reader(ed, angle.page)
    view.append(node('h3', angle.titre), node('p', angle.texte), link)
  }
  view.append(node('h3', 'Qui cite le roman ?'))
  for (const src of ed.sources) {
    const line = node('p', src.reference, 'source')
    if (src.lien) {
      const link = node('a', 'Consulter le texte ↗')
      link.href = src.lien
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      line.append(' ', link)
    }
    view.append(line)
  }
}
$('#offline').onclick = () => {
  modal('download', 'Lire hors ligne')
  for (const ed of editions.filter(ed => ed.telechargement)) {
    const row = node('div', null, 'line')
    const pic = node('img'), info = node('div')
    pic.alt = ''
    pic.src = ed.root + ed.couverture
    const link = node('a', ed.telechargement.endsWith('.zip') ? 'Télécharger le ZIP' : 'Ouvrir les téléchargements')
    link.href = ed.root + ed.telechargement
    info.append(node('h3', ed.titre), link)
    if (ed.miseAJour) {
      const update = node('a', 'Mettre à jour un pack existant')
      update.href = ed.root + ed.miseAJour
      info.append(node('br'), update)
    }
    row.append(pic, info)
    view.append(row)
  }
  view.append(node('p', 'Décompresse entièrement le ZIP puis ouvre index.html. Sur un appareil confié à un enfant, choisis le ZIP jeunesse seul. Le pack famille permet de changer librement d’édition.'))
}
$('#close').onclick = () => dialog.close()
dialog.addEventListener('close', () => { view.replaceChildren(); step = null })
dialog.addEventListener('click', ev => {
  const r = dialog.getBoundingClientRect()
  if (ev.target === dialog && (ev.clientY < r.top || ev.clientY > r.bottom || ev.clientX < r.left || ev.clientX > r.right)) dialog.close()
})
dialog.addEventListener('keydown', ev => {
  if (step && ['ArrowLeft','ArrowRight'].includes(ev.key)) {
    ev.preventDefault()
    step(ev.key === 'ArrowRight' ? 1 : -1)
  }
})
$('#saved').onclick = () => { onlySaved = !onlySaved; display() }
$('#empty button').onclick = () => { onlySaved = false; query.value = ''; display(); query.focus() }
query.addEventListener('input', display)
$('#total').textContent = editions.length + (editions.length > 1 ? ' albums' : ' album') + '  ·  ' + editions.reduce((n, ed) => n + ed.pages, 0) + ' pages'
$('#offline').hidden = !editions.some(ed => ed.telechargement)
theme()
display()
addEventListener('pageshow', event => { if (event.persisted) display() })
