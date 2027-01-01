import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { HashRouter, NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { supabase } from './supabaseClient.js'
import ringsEmeraldPhoto from './jewelry-images/rings-emerald.webp'
import ringsRubyPhoto from './jewelry-images/rings-ruby.webp'
import ringsSapphirePhoto from './jewelry-images/rings-sapphire.webp'
import ringsAmethystPhoto from './jewelry-images/rings-amethyst.webp'
import ringsOpalPhoto from './jewelry-images/rings-opal.webp'
import setsEmeraldPhoto from './jewelry-images/sets-emerald.webp'
import setsRubyPhoto from './jewelry-images/sets-ruby.webp'
import setsSapphirePhoto from './jewelry-images/sets-sapphire.webp'
import setsAmethystPhoto from './jewelry-images/sets-amethyst.webp'
import setsTopazPhoto from './jewelry-images/sets-topaz.webp'
import setsPearlPhoto from './jewelry-images/sets-pearl.webp'
import setsGarnetPhoto from './jewelry-images/sets-garnet.webp'
import setsPeridotPhoto from './jewelry-images/sets-peridot.webp'
import setsOpalPhoto from './jewelry-images/sets-opal.webp'
import setsQuartzPhoto from './jewelry-images/sets-quartz.webp'
import braceletsSapphirePhoto from './jewelry-images/bracelets-sapphire.webp'
import braceletsAmethystPhoto from './jewelry-images/bracelets-amethyst.webp'
import braceletsTopazPhoto from './jewelry-images/bracelets-topaz.webp'
import braceletsPearlPhoto from './jewelry-images/bracelets-pearl.webp'
import braceletsPeridotPhoto from './jewelry-images/bracelets-peridot.webp'

import necklacesEmeraldPhoto from './jewelry-images/necklaces-emerald.webp'
import necklacesPearlPhoto from './jewelry-images/necklaces-pearl.webp'
import necklacesGarnetPhoto from './jewelry-images/necklaces-garnet.webp'

import 'react-datepicker/dist/react-datepicker.css';
import DateField from './DateField.jsx';
import AuthDemo from './AuthDemo.jsx';

// اللغة والاتجاهات
const LanguageContext = createContext(null)

export default function App() {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('gem-journal-language') === 'en' ? 'en' : 'ar' }
    catch { return 'ar' }
  })
   // اتجاه اللغة العربية
  const direction = language === 'ar' ? 'rtl' : 'ltr'
 // دالة الترجمة
  const t = key => words[language][key]

  useEffect(() => {
    const html = document.documentElement
    const oldLang = html.lang
    const oldDir = html.dir
    const oldTitle = document.title
    html.lang = language
    html.dir = direction
    document.title = words[language].brand
    try { localStorage.setItem('gem-journal-language', language) } catch { /* optional */ }
    return () => {
      html.lang = oldLang
      html.dir = oldDir
      document.title = oldTitle
    }
  }, [language, direction])

  return (
    <LanguageContext.Provider value={{ language, setLanguage, direction, t }}>
      <AppContent />
    </LanguageContext.Provider>
  )
}

// الثيم تبع الموقع فاتح وغامقٍ
const themeStorageKey = 'gem-journal-theme'

function initialTheme() {
  try {
    const saved = window.localStorage.getItem(themeStorageKey)
    if (saved === 'light' || saved === 'dark') return saved
  } catch { /* The toggle still works without storage. */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// الهيكل العام 
// الشريط العلوي اللي يحتوي على زر تبديل اللغة والثيم 
function AppContent() {
  const { language, setLanguage, direction, t } = useContext(LanguageContext)
  const alternate = language === 'ar' ? 'en' : 'ar'
  const [userId, setUserId] = useState(undefined)
  const [theme, setTheme] = useState(initialTheme)
  const dark = theme === 'dark'

  useEffect(() => {
    const html = document.documentElement
    const previous = html.getAttribute('data-jewelry-theme')
    html.setAttribute('data-jewelry-theme', theme)
    return () => {
      if (previous === null) html.removeAttribute('data-jewelry-theme')
      else html.setAttribute('data-jewelry-theme', previous)
    }
  }, [theme])

  // زر الثيم الغامق وينحفظ الاختيار في المتصفح
  function toggleTheme() {
    const next = dark ? 'light' : 'dark'
    setTheme(next)
    try { window.localStorage.setItem(themeStorageKey, next) } catch { /* optional */ }
  }

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => setUserId(session?.user.id ?? null)
    )
    return () => subscription.unsubscribe()
  }, [])

  // الواجهة وحتويات الصفحة
  return (
    <div className="gem-ui" data-theme={theme} dir={direction} lang={language}>
      <style>{gemStyles}</style>
      <header>
        <strong>◇ {t('brand')}</strong>
        <div className="gem-header-controls">
          <button type="button" className="gem-theme-toggle" aria-pressed={dark} onClick={toggleTheme}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.9 13.3a9 9 0 0 1-10.2-10.2 9 9 0 1 0 10.2 10.2Z" />
            </svg>
            <span>{t('darkMode')}</span>
            <span className="gem-theme-track" aria-hidden="true" />
          </button>
          <button type="button" title={t('changeLanguage')} lang={alternate}
            onClick={() => setLanguage(alternate)}>{alternate === 'en' ? 'English' : 'العربية'}</button>
        </div>
      </header>
      {userId === undefined ? <p role="status">{t('checkingAuth')}</p>
        : userId === null ? <AuthDemo language={language} />
        : <GemWorkspace key={userId} userId={userId} />}
    </div>
  )
}

// التنقل والمسارات
function GemWorkspace({ userId }) {
  const { t, language } = useContext(LanguageContext)
  const [draft, setDraft] = useState(null)
  const [collectionVersion, setCollectionVersion] = useState(0)
  const { collections, failed } = useCatalogCollections(userId, collectionVersion)
  const [pieceVersion, setPieceVersion] = useState(0)
  const { pieces, failed: piecesFailed } = useCatalogPieces(userId, pieceVersion)
  const inventory = pieces === null ? null : catalogInventory(pieces)
  const refreshPieces = () => setPieceVersion(version => version + 1)
  const placementProps = { inventory, piecesFailed, collections, userId, refreshPieces, onChoose: setDraft }
  const format = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en')
  return (
    <HashRouter>
      <nav aria-label={t('navigation')}>
        <NavLink to="/gems">{t('gems')}</NavLink>
        <NavLink to="/collections">{t('collections')}</NavLink>
        <NavLink to="/loans">{t('loans')}</NavLink>
      </nav>
      <nav className="jewelry-nav" aria-label={t('catalogCategories')}>
        {Object.keys(jewelryCatalog).map(category =>
          <NavLink key={category} to={`/${category}`}><span>{t(category)}</span>
            {inventory && <small>{format.format(inventory.filter(piece => piecePlacement(piece) === category).length)}</small>}
          </NavLink>)}
        {collections?.map(collection => <NavLink key={`collection-${collection.id}`}
          to={`/collection/${encodeURIComponent(collection.id)}`}><bdi>{collection.name}</bdi></NavLink>)}
      </nav>
      {failed && <p className="gem-note" role="alert">{t('collectionTabsLoadFailed')}</p>}
      <Routes>
        {Object.keys(jewelryCatalog).map(category =>
          <Route key={category} path={`/${category}`} element={
            <JewelryCatalog key={category} category={category} {...placementProps} />
          } />)}
        <Route path="/gems" element={<GemScreen title={t('gems')} note={t('gemsNote')}>
          <GemList draft={draft} clearDraft={setDraft} userId={userId} collections={collections} onPiecesChange={refreshPieces} />
        </GemScreen>} />
        <Route path="/collections" element={<CollectionsScreen userId={userId} onPiecesChange={refreshPieces}
          onCollectionsChange={() => setCollectionVersion(version => version + 1)} />} />
        <Route path="/collection/:collectionId" element={
          <CatalogCollectionRoute failed={failed} {...placementProps} />
        } />
        <Route path="/loans" element={<LoansScreen userId={userId} onPiecesChange={refreshPieces} />} />
        <Route path="*" element={<Navigate to="/rings" replace />} />
      </Routes>
    </HashRouter>
  )
}

// اطار لكل الصفحات 
function GemScreen({ title, note, children }) {
  return <main><h1>{title}</h1>{note && <p className="gem-note">{note}</p>}{children}</main>
}

// قراءة المجموعات ( هوك)
function useCatalogCollections(userId, version) {
  const [collections, setCollections] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const rows = await readCollectionRows('collections', 'id, name',
          query => query.eq('user_id', userId))
        if (active) {
          setCollections(rows)
          setFailed(false)
        }
      } catch {
        if (active) setFailed(true)
      }
    }
    load()
    return () => { active = false }
  }, [userId, version])

  return { collections, failed }
}

// صفحة المجموعات؛ تعديل حفظ حذف
function CollectionsScreen({ userId, onCollectionsChange, onPiecesChange }) {
  const { t } = useContext(LanguageContext)
  const [collections, setCollections] = useState([])
  const [gems, setGems] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  //يقفل الحقول والأزرار أثناء التحميل أو الحفظ حتى لا تتكرر العملية مرتين.
  const locked = loading || loadFailed || busy

  // قراءة المجموعات والاحجار حسب حساب المتسخدم ( انا) في سوبابيز
  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [saved, stones] = await Promise.all([
          readCollectionRows('collections', 'id, name, description', query => query.eq('user_id', userId)),
          readUserPieces(userId),
        ])
        if (!active) return
        setCollections(saved)
        setGems(stones)
      } catch {
        if (active) setLoadFailed(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [userId, version])

  function refresh() {
    setLoading(true)
    setLoadFailed(false)
    setVersion(value => value + 1)
  }

  function clearForm() {
    setEditId(null)
    setName('')
    setDescription('')
  }
  //دالة الحفظ المشتركة: تنفّذ أمر سوبابيز ولا تعلن النجاح إلا إذا رجعت القاعدة صف واحد.
  // عند الخطأ يترجم رمز الخطأ إلى رسالة مفهومة، ثم يعاد تحميل القائمة.
  async function write(query, success, failure, onSuccess) {
    setBusy(true)
    setError('')
    setStatus('')
    try {
      // لا نعرض نجاحا إلا إذا أعادت القاعدة معرف صف واحد تغير .
      const { error } = await query.select('id').single()
      if (error) throw error
      onSuccess?.()
      setStatus(success)
      refresh()
    } catch (err) {
      if (err?.code === '23505' && failure === 'collectionSaveFailed') {
        setError('duplicateCollection')
      } else if (err?.code === '23503' && failure === 'collectionDeleteFailed') {
        setError('collectionStillLinked')
        refresh()
      } else {
        setError(failure)
        refresh()
      }
    } finally {
      setBusy(false)
    }
  }

  // عند الإرسال: يتم التحقق من الاسم، ثم نحدث مجموعة موجودة أو نضيف مجموعة جديدة.
  function save(event) {
    event.preventDefault()
    if (locked) return
    if (!name.trim()) {
      setStatus('')
      setError('requiredCollectionName')
      return
    }
    const fields = { name: name.trim(), description: description.trim() || null }
    const table = supabase.from('collections')
    const query = editId ? table.update(fields).eq('id', editId) : table.insert(fields)
    write(query, 'collectionSaved', 'collectionSaveFailed', () => {
      clearForm()
      onCollectionsChange()
    })
  }
// تعديل المجموعة 
  function startEdit(collection) {
    setEditId(collection.id)
    setName(collection.name)
    setDescription(collection.description ?? '')
    setError('')
    setStatus('')
    document.getElementById('collection-name')?.focus()
  }
     //  مع تاكيد قبل الحذف منع حذف المجموعة اذا تضمنت قطع مرتبطة بها 
  function remove(collection) {
    if (locked || gems.some(gem => gem.collection_id === collection.id)) return
    if (!window.confirm(t('collectionDeleteConfirm').replace('{name}', () => `\u2068${collection.name}\u2069`))) return
    write(supabase.from('collections').delete().eq('id', collection.id),
      'collectionDeleted', 'collectionDeleteFailed', () => {
        if (editId === collection.id) clearForm()
        onCollectionsChange()
      })
  }
         // نقل القطعة بين المجموعات 
  async function move(piece, collectionId) {
    if (locked) return
    setBusy(true)
    setError('')
    setStatus('')
    try {
      await movePiece(piece, collectionPlacement(collectionId), userId)
      setStatus('pieceMoved')
    } catch {
      setError('pieceMoveFailed')
    } finally {
      onPiecesChange()
      refresh()
      setBusy(false)
    }
  }
      // قطع المستخدمة المحفوظة + تصاميم الكتالوج التي لم يتم حفظها بعد
  const inventory = catalogInventory(gems)

  return (
    <GemScreen title={t('collections')} note={t('collectionsNote')}>
      <section className="collections-feature" aria-busy={loading || busy}>
        <form onSubmit={save} noValidate>
          <fieldset disabled={locked}>
            <legend>{t(editId ? 'editCollection' : 'addCollection')}</legend>
            <label>{t('collectionName')}
              <input id="collection-name" dir="auto" required value={name} onChange={e => setName(e.target.value)} />
            </label>
            <label>{t('description')}
              <input dir="auto" value={description} onChange={e => setDescription(e.target.value)} />
            </label>
            <div className="collection-actions">
              <button type="submit">{t(editId ? 'saveChanges' : 'addCollection')}</button>
              {editId && <button type="button" onClick={clearForm}>{t('cancel')}</button>}
            </div>
          </fieldset>
        </form>
        <div aria-live="polite">
          {(busy || loading) && <p role="status">{t(busy ? 'working' : 'loadingCollections')}</p>}
          {!busy && !loading && status && <p role="status" className="collection-result">{t(status)}</p>}
        </div>
        {error && <p role="alert">{t(error)}</p>}
        {loadFailed && <>
          <p role="alert">{t('collectionsLoadFailed')}</p>
          <button type="button" onClick={refresh}>{t('retryCollections')}</button>
        </>}
        <h2>{t('savedCollections')}</h2>
        {!loading && !loadFailed && collections.length === 0 && <p>{t('noCollections')}</p>}
        {collections.length > 0 && <ul className="collection-list">
          {collections.map(collection => <CollectionCard key={collection.id}
            collection={collection} members={gems.filter(gem => gem.collection_id === collection.id)}
            availablePieces={inventory.filter(piece => piecePlacement(piece) !== collectionPlacement(collection.id))}
            collections={collections} locked={locked} onEdit={startEdit} onRemove={remove} onMove={move} />)}
        </ul>}
      </section>
    </GemScreen>
  )
}
      // قراءة الصفوف على الصفحات
async function readCollectionRows(table, columns, filter = query => query) {
  const pageSize = 100
  const rows = []
  for (let start = 0; ; start += pageSize) {
    const { data, error } = await filter(supabase.from(table).select(columns))
      .order('name').order('id').range(start, start + pageSize - 1)
    if (error) throw error
    rows.push(...data)
    if (data.length < pageSize) return rows
  }
}

function CollectionCard({ collection, members, availablePieces, collections, locked, onEdit, onRemove, onMove }) {
  const { t, language } = useContext(LanguageContext)
  const [pieceId, setPieceId] = useState('')
  const selected = availablePieces.find(piece => inventoryKey(piece) === pieceId)
  return (
    <li className="collection-card">
      <h3><bdi>{collection.name}</bdi></h3>
      {collection.description && <p><bdi>{collection.description}</bdi></p>}
      <div className="collection-actions">
        <button type="button" disabled={locked} onClick={() => onEdit(collection)}>{t('edit')}</button>
        <button type="button" disabled={locked || members.length > 0}
          onClick={() => onRemove(collection)}>{t('deleteCollection')}</button>
      </div>
      {members.length > 0 && <p className="collection-hint">{t('collectionDeleteRule')}</p>}
      <div className="collection-members">
        <h4>{t('collectionMembers')}</h4>
        {members.length === 0 ? <p className="collection-hint">{t('noCollectionMembers')}</p> : (
          <ul>{members.map(piece => {
            const label = savedPieceLabel(piece, language)
            return <li key={piece.id}>
              <div className="collection-gem-info">
                <SavedPieceImage piece={piece} />
                <span className="collection-gem-label">
                  <bdi>{label.name}</bdi><small><bdi>{label.gem_type}</bdi></small>
                </span>
              </div>
            </li>
          })}</ul>
        )}
        {availablePieces.length > 0 ? (
          <div className="collection-picker">
            <label>{t('moveIntoCollection')}
              <PieceMoveSelect pieces={availablePieces} collections={collections} showSource
                value={selected ? pieceId : ''} onChange={setPieceId} disabled={locked} />
            </label>
            <button type="button" disabled={locked || !selected}
              onClick={() => { onMove(selected, collection.id); setPieceId('') }}>{t('moveHere')}</button>
          </div>
        ) : <p className="collection-hint">{t('noPiecesToMove')}</p>}
      </div>
    </li>
  )
}

        // صفحة الاعارات 
function LoansScreen({ userId, onPiecesChange }) {
  const { language, t } = useContext(LanguageContext)
  const [loans, setLoans] = useState([])
  const [gems, setGems] = useState([])
  const [form, setForm] = useState(emptyLoan)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const locked = loading || loadFailed || busy
  const today = localLoanDate()
  const gemsById = new Map(gems.map(gem => [String(gem.id), gem]))

          //  تحدد القطع المعارة في الوقت الحالي ( اعارة دون تاريخ ارجاع) لكي لا تعار القطعة مرتين في الوقت نفسه
  const unavailableGemIds = new Set(loans.filter(loan => loan.returned_on == null && loan.id !== editId)
    .map(loan => String(loan.gem_id)))
  const isUnavailable = gemId => !form.returned_on && unavailableGemIds.has(String(gemId))
  const equivalentGem = design => findSavedDesign(gems, design.key)
  const design = catalogDesignsByKey.get(form.gem_id)
  const matchingGem = design ? equivalentGem(design) : undefined
  const designOptions = catalogDesigns.filter(option => !equivalentGem(option))
  const selectedGem = matchingGem ? String(matchingGem.id)
    : gemsById.has(form.gem_id) || design ? form.gem_id : ''
  const languageIndex = language === 'ar' ? 0 : 1

  // نقرأ الإعارات والقطع المحفوظة. القاعدة تتيح فقط صفوف صاحب الحساب
  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [records, stones] = await Promise.all([
          readLoanRows(), readUserPieces(userId),
        ])
        if (!active) return
        setLoans(records)
        setGems(stones)
      } catch {
        if (active) setLoadFailed(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [version])

  function refresh() {
    setLoading(true)
    setLoadFailed(false)
    setVersion(value => value + 1)
  }

  function clearForm() {
    setEditId(null)
    setForm(emptyLoan())
  }

  function change(field, value) {
    setForm(previous => ({ ...previous, [field]: value }))
  }

  async function write(run, success, failure, onSuccess) {
    setBusy(true)
    setError('')
    setStatus('')
    try {
      //لا نعرض نجاحا إذا لم ترجع القاعدة معرف صف واحد تغير فعلا
      const { data, error } = await run()
      if (error || !data?.id) throw error ?? new Error('No saved loan')
      onSuccess?.()
      setStatus(success)
    } catch (err) {
      setError(err?.code === 'gemCreateFailed' ? 'saveFailed'
        : err?.code === 'gemAlreadyOnLoan' ? 'loanGemAlreadyOpen'
        : err?.code === '23503' ? 'loanGemUnavailable'
        : err?.code === '23514' ? 'loanDateOrder' : failure)
    } finally {
      refresh()
      setBusy(false)
    }
  }
       // عند الحفظ: نتحقق من الحقول ومن ترتيب التواريخ، ومن أن القطعة ليست معارة في إعارة أخرى مفتوحة.
  // إن كانت القطعة تصميما من الكتالوج، نحفظها كقطعة أولا ثم نسجل الإعارة عليه
  function save(event) {
    event.preventDefault()
    if (locked) return
    setStatus('')
    const { borrower_name, loaned_on, due_on, returned_on } = form
    if (!selectedGem || !borrower_name.trim() || !loaned_on) {
      setError('loanRequired')
      return
    }
    if ((due_on && due_on < loaned_on) || (returned_on && returned_on < loaned_on)) {
      setError('loanDateOrder')
      return
    }
    if (isUnavailable(selectedGem)) {
      setError('loanGemAlreadyOpen')
      return
    }
    write(async () => {
      let gemId = matchingGem?.id ?? gemsById.get(selectedGem)?.id
      if (design && gemId == null) {
        try {
          // A design could have been moved or saved from another tab since this form loaded.
          const fresh = findSavedDesign(await readUserPieces(userId), design.key)
          if (fresh) {
            gemId = fresh.id
          } else {
            const { data, error } = await supabase.from('gems')
              .insert({ ...designFields(design, languageIndex), category: design.category }).select('id').single()
            if (error || data?.id == null) throw error ?? new Error('No saved piece')
            gemId = data.id
            onPiecesChange()
          }
          // Keep the saved piece selected if the separate loan write fails.
          change('gem_id', String(gemId))
        } catch {
          throw Object.assign(new Error('Could not save design as a piece'), { code: 'gemCreateFailed' })
        }
      }
      if (!returned_on) {
        // Check current rows before saving; the loaded list may be stale in another tab.
        let openLoan = supabase.from('loans').select('id').eq('gem_id', gemId).is('returned_on', null)
        if (editId !== null) openLoan = openLoan.neq('id', editId)
        const { data, error } = await openLoan.limit(1)
        if (error) throw error
        if (data?.length) throw Object.assign(new Error('Piece already on loan'), { code: 'gemAlreadyOnLoan' })
      }
      const fields = { gem_id: gemId, borrower_name: borrower_name.trim(), loaned_on,
        due_on: due_on || null, returned_on: returned_on || null }
      const table = supabase.from('loans')
      const query = editId ? table.update(fields).eq('id', editId) : table.insert(fields)
      return query.select('id').single()
    }, 'loanSaved', 'loanSaveFailed', clearForm)
  }
//تعديل الاعارة 
  function startEdit(loan) {
    setEditId(loan.id)
    setForm({ gem_id: String(loan.gem_id), borrower_name: loan.borrower_name, loaned_on: loan.loaned_on,
      due_on: loan.due_on ?? '', returned_on: loan.returned_on ?? '' })
    setStatus('')
    setError('')
    document.getElementById('loan-borrower')?.focus()
  }

  function recordReturn(loan) {
    const date = localLoanDate()
    if (locked || loan.returned_on || date < loan.loaned_on) return
    // حدث تاريخ الإرجاع فقط، ولا نستبدل تاريخ قد يكون حفظ من نافذة أخرى
    const query = supabase.from('loans').update({ returned_on: date }).eq('id', loan.id)
      .is('returned_on', null).lte('loaned_on', date)
    write(() => query.select('id').single(), 'loanReturnSaved', 'loanSaveFailed', () => {
      if (editId === loan.id) change('returned_on', date)
    })
  }

  // حذف الإعارة يحذف السجل فقط والقطعة تبقى محفوظة في المخزون
  function remove(loan) {
    if (locked || !window.confirm(t('loanDeleteConfirm').replace('{name}', () => `\u2068${loan.borrower_name}\u2069`))) return
    //لحذف سجل الإعارة، والقطعة تبقى في المخزون.
    write(() => supabase.from('loans').delete().eq('id', loan.id).select('id').single(), 'loanDeleted', 'loanDeleteFailed', () => {
      if (editId === loan.id) clearForm()
    })
  }

  return (
    <GemScreen title={t('loans')} note={t('loansNote')}>
      <section className="loans-feature" aria-busy={loading || busy}>
        <form onSubmit={save} noValidate>
          <fieldset disabled={locked}>
            <legend>{t(editId ? 'editLoan' : 'addLoan')}</legend>
            <label>{t('gem')}
              <select id="loan-piece" aria-describedby="loan-availability-hint" required value={selectedGem}
                onChange={e => { change('gem_id', e.target.value); setError('') }}>
                <option value="">{t('chooseLoanPiece')}</option>
                {gems.map(gem => {
                  const unavailable = isUnavailable(gem.id)
                  const label = savedPieceLabel(gem, language)
                  return <option key={gem.id} value={gem.id} disabled={unavailable} dir="auto">
                    {label.name} · {label.gem_type}{unavailable ? ` (${t('loanOnLoanOption')})` : ''}
                  </option>
                })}
                {designOptions.length > 0 && <optgroup label={t('loanFromDesigns')}>
                  {designOptions.map(({ key, item }) => <option key={key} value={key} dir="auto">
                    {item[languageIndex]} · {jewelryStones[item[2]][languageIndex]}
                  </option>)}
                </optgroup>}
              </select>
              <small className="collection-hint" id="loan-availability-hint">{t('loanAvailabilityHint')}</small>
            </label>
            <label>{t('borrower')}
              <input id="loan-borrower" dir="auto" required value={form.borrower_name} onChange={e => change('borrower_name', e.target.value)} />
            </label>
            <label>{t('loanDate')}
              <DateField required value={form.loaned_on} onChange={e => change('loaned_on', e.target.value)} />
            </label>
            <label>{t('dueDate')}
              <DateField min={form.loaned_on || undefined} value={form.due_on} onChange={e => change('due_on', e.target.value)} />
            </label>
            {editId && <label>{t('returnDateOptional')}
              <DateField min={form.loaned_on || undefined} value={form.returned_on} onChange={e => change('returned_on', e.target.value)} />
            </label>}
            <div className="loan-actions loan-form-actions">
              <button type="submit">{t(editId ? 'saveChanges' : 'addLoan')}</button>
              {editId && <button type="button" onClick={() => { clearForm(); setError(''); setStatus('') }}>{t('cancel')}</button>}
            </div>
          </fieldset>
        </form>
        <div aria-live="polite">
          {(busy || loading) && <p role="status">{t(busy ? 'working' : 'loadingLoans')}</p>}
          {!busy && !loading && status && <p role="status" className="loan-result">{t(status)}</p>}
        </div>
        {error && <p role="alert">{t(error)}</p>}
        {loadFailed && <>
          <p role="alert">{t('loansLoadFailed')}</p>
          <button type="button" onClick={refresh}>{t('retryCollections')}</button>
        </>}
        <h2>{t('savedLoans')}</h2>
        {!loading && !loadFailed && loans.length === 0 && <p>{t('noLoans')}</p>}
        {loans.length > 0 && <ul className="loan-list">
          {loans.map(loan => {
            const gem = gemsById.get(String(loan.gem_id))
            const state = loan.returned_on ? 'loanReturned' : loan.due_on && loan.due_on < today ? 'loanOverdue' : 'loanOpen'
            return <li className="loan-card" key={loan.id}>
              <div className="loan-heading">
                <h3><bdi>{gem ? savedPieceLabel(gem, language).name : t('loanUnknownGem')}</bdi></h3>
                <span className="loan-badge">{t(state)}</span>
              </div>
              <dl>
                <div><dt>{t('borrower')}</dt><dd><bdi>{loan.borrower_name}</bdi></dd></div>
                <div><dt>{t('loanDate')}</dt><dd>{displayLoanDate(loan.loaned_on, language)}</dd></div>
                {loan.due_on && <div><dt>{t('dueDateLabel')}</dt><dd>{displayLoanDate(loan.due_on, language)}</dd></div>}
                {loan.returned_on && <div><dt>{t('returnDateLabel')}</dt><dd>{displayLoanDate(loan.returned_on, language)}</dd></div>}
              </dl>
              <div className="loan-actions">
                {!loan.returned_on && loan.loaned_on <= today && <button type="button" disabled={locked} onClick={() => recordReturn(loan)}>{t('markReturnedToday')}</button>}
                <button type="button" disabled={locked} onClick={() => startEdit(loan)}>{t('edit')}</button>
                <button type="button" disabled={locked} onClick={() => remove(loan)}>{t('deleteLoan')}</button>
              </div>
            </li>
          })}
        </ul>}
      </section>
    </GemScreen>
  )
}
// ترتيب قراءة الاعارة من الاحدث ال الاقدم 
async function readLoanRows() {
  const pageSize = 100
  const rows = []
  for (let start = 0; ; start += pageSize) {
    const { data, error } = await supabase.from('loans')
      .select('id, gem_id, borrower_name, loaned_on, due_on, returned_on')
      .order('loaned_on', { ascending: false }).order('id').range(start, start + pageSize - 1)
    if (error) throw error
    rows.push(...data)
    if (data.length < pageSize) return rows
  }
}

function localLoanDate() {
  const date = new Date()
  const pad = value => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function emptyLoan() {
  return { gem_id: '', borrower_name: '', loaned_on: localLoanDate(), due_on: '', returned_on: '' }
}

function displayLoanDate(value, language) {
  return <time dateTime={value}><bdi>{new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : 'en-GB',
    { calendar: 'gregory', timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date(`${value}T00:00:00Z`))}</bdi></time>
}
 // تنسيقات منفصلة عن ملف التنسيق 
const gemStyles = `
  html[data-jewelry-theme="light"] { color-scheme:light; }
  html[data-jewelry-theme="dark"] { color-scheme:dark; background:#101814; }
  .gem-ui { --bg:#f4efec; --panel:#fff; --surface:#fff; --control:#fff; --ink:#251f21;
    --muted:#585254; --line:#d8d3d1; --control-line:#827b77; --accent:#166050; --on-accent:#fff;
    --soft:#e4f0ec; --hover:#ecf4f0; --disabled:#eeeae7; --photo:#e8ded2; --danger:#972b38;
    color-scheme:light; text-align:start; color:var(--ink);
    background:var(--bg); font:16px/1.55 Tahoma,Arial,sans-serif;
    box-sizing:border-box; width:min(100%, 920px); margin:1rem auto; padding:clamp(10px, 3vw, 24px); border-radius:18px; }
  .gem-ui[data-theme="dark"] { color-scheme:dark; --bg:#18241e; --panel:#1e2c25; --surface:#25362d;
    --control:#14231b; --ink:#f5f1e8; --muted:#bdcdc3; --line:#465d51; --control-line:#71877c;
    --accent:#a5e1c7; --on-accent:#11251b; --soft:#2a493b; --hover:#314b3f; --disabled:#2a3831;
    --photo:#30362d; --danger:#ffb4b8; }
  .gem-ui *, .gem-ui *::before { box-sizing:border-box; }
  .gem-ui header { font-size:1.15rem; padding:6px 4px 13px; display:flex; flex-wrap:wrap;
    gap:8px 12px; justify-content:space-between; align-items:center; }
  .gem-ui header strong { min-inline-size:0; overflow-wrap:anywhere; }
  .gem-ui .gem-header-controls { display:flex; flex-wrap:wrap; align-items:center; gap:6px; font-size:.875rem; }
  .gem-ui .gem-theme-toggle { display:inline-flex; gap:7px; align-items:center; font-weight:600; }
  .gem-ui .gem-theme-toggle svg { flex:none; }
  .gem-ui .gem-theme-track { display:grid; align-items:center; inline-size:27px; block-size:16px; flex:none;
    padding-inline:2px; border-radius:999px; background:var(--disabled); border:1px solid var(--control-line); }
  .gem-ui .gem-theme-track::before { content:""; inline-size:10px; block-size:10px; border-radius:50%;
    justify-self:start; background:var(--muted); }
  .gem-ui .gem-theme-toggle[aria-pressed="true"] { background:var(--soft); color:var(--accent); }
  .gem-ui .gem-theme-toggle[aria-pressed="true"] .gem-theme-track { background:var(--accent); border-color:var(--accent); }
  .gem-ui .gem-theme-toggle[aria-pressed="true"] .gem-theme-track::before { justify-self:end; background:var(--on-accent); }
  .gem-ui nav { display:flex; gap:4px; background:var(--panel); padding:5px; border:1px solid var(--line); border-radius:12px; margin-bottom:12px; }
  .gem-ui nav a { flex:1; min-width:0; text-align:center; color:var(--ink); text-decoration:none; font-weight:bold; padding:10px 3px; border-radius:8px; }
  .gem-ui nav a[aria-current] { background:var(--soft); color:var(--accent); }
  .gem-ui main { background:var(--panel); padding:clamp(12px, 4vw, 28px); border-radius:14px; }
  .gem-ui h1 { font-size:clamp(1.6rem, 3vw, 2.2rem); margin:0; line-height:1.3; }
  .gem-ui h2 { font-size:1.13rem; margin-block:16px 5px; }
  .gem-ui .gem-note { color:var(--muted); margin:6px 0 16px; }
  .gem-ui fieldset { min-inline-size:0; margin:0; padding:12px; display:grid; gap:8px; border:1px solid var(--line); border-radius:12px; }
  .gem-ui legend { font-weight:bold; padding-inline:5px; }
  .gem-ui fieldset p { margin:0; }
  .gem-ui label { display:grid; gap:3px; min-width:0; }
  .gem-ui input, .gem-ui select, .gem-ui button { font:inherit; color:var(--ink); background:var(--control);
    border:1px solid var(--control-line); border-radius:8px; min-height:43px; padding:5px 9px; }
  .gem-ui input, .gem-ui select { width:100%; min-width:0; }
  .gem-ui option, .gem-ui optgroup { background:var(--control); color:var(--ink); }
  .gem-ui button { justify-self:start; }
  .gem-ui button:enabled { cursor:pointer; }
  .gem-ui :is(button, input, select, a):focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
  .gem-ui > p { margin:0; overflow-wrap:anywhere; }
  .gem-ui button[type=submit] { color:var(--on-accent); background:var(--accent); border-color:var(--accent); }
  .gem-ui :is(button, input, select):disabled { color:var(--muted); background:var(--disabled); border-color:var(--line); }
  .gem-ui option:disabled { color:var(--muted); }
  .gem-ui [role=alert], .gem-ui .piece-photo-field small[role=alert] { color:var(--danger); }
  @media (hover:hover) {
    .gem-ui nav a:not([aria-current]):hover, .gem-ui button:not([type=submit]):enabled:hover { background:var(--hover); }
    .gem-ui button[type=submit]:enabled:hover { box-shadow:inset 0 0 0 1px var(--on-accent); }
  }
  @media (max-width:420px) {
    .gem-ui header { column-gap:8px; }
    .gem-ui .gem-header-controls, .gem-ui .gem-theme-toggle { gap:5px; }
  }
  .gem-ui a { color:var(--accent); }
  @media(min-width:590px) { .gem-ui fieldset { grid-template-columns:repeat(2,minmax(0,1fr)); } .gem-ui fieldset button { grid-row:auto; } }
  .gem-ui .collections-feature { overflow-wrap:anywhere; }
  .gem-ui .catalog-move { margin-block:12px 16px; }
  .gem-ui .catalog-move fieldset { background:var(--panel); }
  .gem-ui .collection-gem-info :is(.catalog-photo,.catalog-sketch) { flex:0 0 64px; width:64px; height:64px; border-radius:8px; }
  .gem-ui .collection-list { padding:0; margin-block:10px 0; list-style:none; display:grid; gap:12px; }
  .gem-ui .collection-card { min-width:0; border:1px solid var(--line); border-radius:12px; padding:14px; }
  .gem-ui .collection-card h3 { font-size:1.12rem; margin:0; }
  .gem-ui .collection-card p { margin:6px 0; }
  .gem-ui .collection-actions { display:flex; flex-wrap:wrap; gap:8px; margin-block-start:8px; }
  .gem-ui .collection-hint { color:var(--muted); }
  .gem-ui .collection-result { color:var(--accent); font-weight:600; }
  .gem-ui .collection-members { border-top:1px solid var(--line); margin-block-start:12px; padding-block-start:10px; }
  .gem-ui .collection-members h4 { margin:0; }
  .gem-ui .collection-members ul { padding:0; margin:4px 0 12px; list-style:none; }
  .gem-ui .collection-members li { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px 10px; padding-block:5px; }
  .gem-ui .collection-gem-info { min-width:0; flex:1 1 156px; display:flex; align-items:center; gap:10px; }
  .gem-ui .collection-gem-label { min-width:0; }
  .gem-ui .collection-gem-label small { display:block; color:var(--muted); }
  .gem-ui .collection-picker { display:grid; gap:6px; align-items:end; }
  @media(min-width:590px) {
    .gem-ui .collection-picker { grid-template-columns:minmax(0,1fr) auto; }
  }
  .gem-ui .loans-feature { overflow-wrap:anywhere; }
  .gem-ui .loan-list { padding:0; margin-block:10px 0; list-style:none; display:grid; gap:12px; }
  .gem-ui .loan-card { min-width:0; border:1px solid var(--line); border-radius:12px; padding:14px; }
  .gem-ui .loan-heading { display:flex; flex-wrap:wrap; align-items:center; gap:6px 12px; }
  .gem-ui .loan-card h3 { font-size:1.12rem; margin:0; min-width:0; }
  .gem-ui .loan-badge { font-size:.9rem; font-weight:600; color:var(--accent); background:var(--soft); border-radius:20px; padding:3px 10px; }
  .gem-ui .loan-card dl { display:grid; gap:6px; margin-block:10px; }
  .gem-ui .loan-card dt { font-size:.9rem; color:var(--muted); }
  .gem-ui .loan-card dd { margin:0; }
  .gem-ui .loan-actions { display:flex; flex-wrap:wrap; gap:8px; margin-block-start:6px; }
  .gem-ui .loan-result { color:var(--accent); font-weight:600; }
  @media(min-width:590px) {
    .gem-ui .loan-form-actions { grid-column:1 / -1; }
    .gem-ui .loan-card dl { grid-template-columns:repeat(2,minmax(0,1fr)); }
  }
  .gem-ui .piece-form fieldset { align-items:start; }
  .gem-ui .piece-grid { list-style:none; padding:0; display:grid; align-items:start; gap:16px;
    grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr)); }
  .gem-ui .piece-grid > li { border:1px solid var(--line); border-radius:16px; overflow:hidden; min-width:0; }
  .gem-ui .piece-details { padding:14px; overflow-wrap:anywhere; }
  .gem-ui .piece-details h3 { margin:0; }
  .gem-ui .piece-details p { margin:3px 0; }
  .gem-ui .piece-category, .gem-ui .collection-gem-label .piece-category { display:inline-block; max-inline-size:100%;
    padding:2px 8px; border-radius:12px; color:var(--accent); background:var(--soft); font-weight:600; }
  .gem-ui .piece-details .piece-actions { margin-block-start:10px; }
  .gem-ui .piece-actions { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
  .gem-ui .piece-form-actions { grid-column:1 / -1; }
  .gem-ui .piece-photo-field { display:grid; align-content:start; gap:3px; min-width:0; overflow-wrap:anywhere; }
  .gem-ui .piece-photo-field small { color:var(--muted); }
  .gem-ui .piece-photo-field small[role=alert] { font-weight:bold; }
  .gem-ui .piece-photo { display:grid; place-items:center; text-align:center; color:var(--muted); background:var(--bg); overflow:hidden; }
  .gem-ui .piece-grid .piece-photo { height:164px; }
  .gem-ui .collection-gem-info .piece-photo { flex:0 0 64px; height:64px; border-radius:8px; }
  .gem-ui .piece-photo img { display:block; width:100%; height:100%; min-height:0; object-fit:contain; }
  .gem-ui .piece-photo-fallback { padding:3px; line-height:1.2; }
  .gem-ui .collection-gem-info .piece-photo-fallback { font-size:.7rem; }
  .gem-ui .jewelry-catalog { min-width:0; }
  .gem-ui .piece-grid :is(.catalog-photo, .catalog-sketch) { height:164px; aspect-ratio:auto; }
  .gem-ui .catalog-collection-title { overflow-wrap:anywhere; }
  .gem-ui .catalog-grid { padding:0; margin:10px 0 0; list-style:none; display:grid; gap:10px; grid-template-columns:repeat(auto-fit,minmax(min(100%,172px),1fr)); }
  .gem-ui .catalog-recent .catalog-grid { grid-template-columns:repeat(auto-fill,minmax(min(100%,172px),1fr)); }
  .gem-ui .catalog-card { min-width:0; display:flex; flex-direction:column; background:var(--panel); border:1px solid var(--line); border-radius:11px; overflow:hidden; }
  .gem-ui .catalog-photo, .gem-ui .catalog-sketch, .gem-ui .catalog-grid .piece-photo { aspect-ratio:1 / 1; width:100%; }
  .gem-ui .catalog-photo { background:var(--photo); }
  .gem-ui .catalog-photo img { display:block; width:100%; height:100%; object-fit:contain; }
  .gem-ui .catalog-sketch { display:grid; place-items:center; background:#203e37; }
  .gem-ui .catalog-sketch svg { display:block; max-width:100%; }
  .gem-ui .catalog-card-content { min-width:0; flex:1; padding:10px; display:flex; flex-direction:column; align-items:flex-start; overflow-wrap:anywhere; }
  .gem-ui .catalog-card-content :is(h2, h3) { font-size:.98rem; line-height:1.35; margin:0 0 9px; }
  .gem-ui .catalog-stone { color:var(--muted); font-size:.83rem; margin:0 0 3px; }
  .gem-ui .catalog-card-content button { margin-block-start:auto; font-size:.87rem; }
  .gem-ui .catalog-card-content .catalog-piece-actions { margin-block-start:8px; }
  .gem-ui .jewelry-nav { flex-wrap:wrap; }
  .gem-ui .jewelry-nav a { flex:1 1 110px; display:flex; flex-direction:column; justify-content:center; align-items:center;
    line-height:1.3; overflow-wrap:anywhere; }
  .gem-ui .jewelry-nav a > * { max-inline-size:100%; }
  .gem-ui .jewelry-nav small { font-size:.78rem; font-weight:normal; color:var(--muted); }
  @media(max-width:420px) { .gem-ui .jewelry-nav { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); } }
  .gem-ui :is(.collection-card, .loan-card, .piece-grid > li, .catalog-card) { background:var(--surface); }
`

// التصاميم الأصلية تظهر في فئتها إلى أن تُحفظ لها قطعة في قاعدة البيانات.
const jewelryCatalog = {
  rings: [
    ['خاتم زمرد بيضاوي مرصّع', 'Accented oval emerald ring', 'emerald', ringsEmeraldPhoto],
    ['خاتم ياقوت أحمر بيضاوي', 'Oval ruby ring', 'ruby', ringsRubyPhoto],
    ['خاتم ياقوت أزرق بيضاوي', 'Oval sapphire ring', 'sapphire', ringsSapphirePhoto],
    ['خاتم جمشت على شكل قطرة مع هالة', 'Teardrop amethyst halo ring', 'amethyst', ringsAmethystPhoto],
    ['خاتم أوبال أزرق بيضاوي', 'Oval blue opal ring', 'opal', ringsOpalPhoto],
  ],
  sets: [
    ['طقم الزمرد بخطوط هندسية', 'Geometric emerald set', 'emerald'],
    ['طقم الياقوت الأحمر بشكل بتلات', 'Ruby petal set', 'ruby'],
    ['طقم الياقوت الأزرق بشكل نجوم', 'Sapphire star set', 'sapphire'],
    ['طقم الجمشت بتصميم الهالة', 'Amethyst halo set', 'amethyst'],
    ['طقم التوباز الأزرق بشكل قطرات', 'Blue topaz drop set', 'topaz'],
    ['طقم اللؤلؤ الكلاسيكي', 'Classic pearl set', 'pearl'],
    ['طقم العقيق الأحمر بتصميم تراثي', 'Vintage garnet set', 'garnet'],
    ['طقم الزبرجد بشكل أوراق', 'Peridot leaf set', 'peridot'],
    ['طقم حجر الأوبال بتصميم قوس', 'Opal arc set', 'opal'],
    ['طقم الكوارتز الوردي بتصميم زهور', 'Rose quartz floral set', 'quartz'],
  ],
  necklaces: [
    ['عقد الزمرد بقلادة مستطيلة', 'Emerald necklace with a rectangular pendant', 'emerald'],
    ['عقد من صفّين من اللؤلؤ', 'Two-strand pearl necklace', 'pearl'],
    ['عقد بأحجار العقيق الأحمر المتدرّجة', 'Graduated garnet necklace', 'garnet'],
  ],
  bracelets: [
    ['سوار الياقوت الأزرق المرصّع', 'Sapphire tennis bracelet', 'sapphire'],
    ['سوار الجمشت بسلسلة رفيعة', 'Amethyst chain bracelet', 'amethyst'],
    ['سوار التوباز الأزرق المفتوح', 'Blue topaz cuff bracelet', 'topaz'],
    ['سوار اللؤلؤ بصفّ واحد', 'Single-strand pearl bracelet', 'pearl'],
    ['سوار الزبرجد بتصميم أوراق', 'Peridot leaf bracelet', 'peridot'],
  ],
}

// Match images to the category and stone key, not to a card position or language.
const jewelryPhotos = {
  sets: {
    emerald: setsEmeraldPhoto,
    ruby: setsRubyPhoto,
    sapphire: setsSapphirePhoto,
    amethyst: setsAmethystPhoto,
    topaz: setsTopazPhoto,
    pearl: setsPearlPhoto,
    garnet: setsGarnetPhoto,
    peridot: setsPeridotPhoto,
    opal: setsOpalPhoto,
    quartz: setsQuartzPhoto,
  },
  necklaces: {
    emerald: necklacesEmeraldPhoto,
    pearl: necklacesPearlPhoto,
    garnet: necklacesGarnetPhoto,
  },
  bracelets: {
    sapphire: braceletsSapphirePhoto,
    amethyst: braceletsAmethystPhoto,
    topaz: braceletsTopazPhoto,
    pearl: braceletsPearlPhoto,
    peridot: braceletsPeridotPhoto,
  },
}

const jewelryStones = {
  emerald: ['زمرد', 'Emerald', '#4ecfa0'], ruby: ['ياقوت أحمر', 'Ruby', '#fc7188'],
  sapphire: ['ياقوت أزرق', 'Sapphire', '#7a99f5'], amethyst: ['جمشت', 'Amethyst', '#c399e6'],
  topaz: ['توباز أزرق', 'Blue topaz', '#7bd6e8'], pearl: ['لؤلؤ', 'Pearl', '#fcf5dc'],
  garnet: ['عقيق أحمر', 'Garnet', '#d97585'], peridot: ['زبرجد', 'Peridot', '#b6db6b'],
  opal: ['أوبال', 'Opal', '#afebdb'], quartz: ['كوارتز وردي', 'Rose quartz', '#f1adc9'],
}

const catalogDesigns = Object.entries(jewelryCatalog).flatMap(([category, items]) =>
  items.map(item => ({ key: `design:${category}:${item[2]}`, category, item })))
const catalogDesignsByKey = new Map(catalogDesigns.map(design => [design.key, design]))

//وظائف مساعدة للكتالوج والمخزون 
function normalizedPieceName(name) {
  return name?.trim().toLowerCase() ?? ''
}

function hasDesignLabels(piece, design) {
  return [0, 1].some(index => piece.name === design.item[index] &&
    piece.gem_type === jewelryStones[design.item[2]][index])
}

// Old catalog loans stored only the localized name, stone and category. Match all
// available fields, never the name alone. Moves keep the original catalog key.
function savedPieceDesign(piece) {
  if (piece.catalog_key) return catalogDesignsByKey.get(piece.catalog_key)
  const category = piece.category
  if (!category && piece.collection_id == null) return undefined
  const matches = catalogDesigns.filter(design => (!category || category === design.category) &&
    hasDesignLabels(piece, design))
  return matches.length === 1 ? matches[0] : undefined
}

function findSavedDesign(pieces, key) {
  return pieces.find(piece => piece.catalog_key === key) ??
    pieces.find(piece => savedPieceDesign(piece)?.key === key)
}

function designFields(design, index = 1) {
  return { name: design.item[index], gem_type: jewelryStones[design.item[2]][index], catalog_key: design.key }
}

function savedPieceLabel(piece, language) {
  const design = savedPieceDesign(piece)
  // A user can change a design's labels without losing its identity or image.
  if (!design || !hasDesignLabels(piece, design)) return piece
  const index = language === 'ar' ? 0 : 1
  return designFields(design, index)
}

function piecePlacement(piece) {
  return piece.collection_id != null ? collectionPlacement(piece.collection_id)
    : isPieceCategory(piece.category) ? piece.category : ''
}

function inventoryKey(piece) {
  return piece.id == null ? piece.catalog_key : `saved:${piece.id}`
}

export function catalogInventory(pieces) {
  const savedKeys = new Set(pieces.map(piece => savedPieceDesign(piece)?.key))
  return [...pieces, ...catalogDesigns.filter(design => !savedKeys.has(design.key)).map(design => ({
    ...designFields(design), category: design.category, collection_id: null,
  }))]
}

function readUserPieces(userId) {
  return readCollectionRows('gems', pieceColumns, query => query.eq('user_id', userId))
}

function placementFields(target) {
  return isPieceCategory(target) ? { category: target, collection_id: null }
    : { category: null, collection_id: target.slice('collection:'.length) }
}

function sameField(query, field, value) {
  return value == null ? query.is(field, null) : query.eq(field, value)
}

async function movePiece(piece, target, userId) {
  const fields = placementFields(target)
  const design = savedPieceDesign(piece)
  const table = supabase.from('gems')
  let query
  if (piece.id == null) {
    // Do not duplicate or silently move an already-saved design from a stale page.
    if (!design || findSavedDesign(await readUserPieces(userId), design.key)) throw new Error('Stale piece')
    query = table.insert({ ...designFields(design), ...fields })
  } else {
    if (design) fields.catalog_key = design.key
    query = table.update(fields).eq('id', piece.id).eq('user_id', userId)
    query = sameField(sameField(query, 'category', piece.category), 'collection_id', piece.collection_id)
    if (design && !piece.catalog_key) {
      query = query.is('catalog_key', null).eq('name', piece.name).eq('gem_type', piece.gem_type)
    }
  }
  const { data, error } = await query.select('id').single()
  if (error || data?.id == null) throw error ?? new Error('Move not confirmed')
}

function designPhoto(category, item) {
  return item[3] ?? jewelryPhotos[category]?.[item[2]]
}

function SavedPieceImage({ piece, sketchOnDownloadFailure = false }) {
  const { language } = useContext(LanguageContext)
  const sketch = <JewelrySketch category={piece.category} color="#edc684" />
  if (piece.image_path) {
    return <PiecePhoto path={piece.image_path} fallback={sketchOnDownloadFailure ? sketch : null} />
  }
  const name = normalizedPieceName(piece.name)
  const design = savedPieceDesign(piece)
  const category = design?.category ?? piece.category
  const match = design?.item ?? (isPieceCategory(category) ? jewelryCatalog[category].find(item =>
    normalizedPieceName(item[0]) === name || normalizedPieceName(item[1]) === name) : undefined)
  if (!match) return sketch
  return <JewelryImage src={designPhoto(category, match)} title={savedPieceLabel(piece, language).name}
    category={category} color={jewelryStones[match[2]][2]} />
}

function useCatalogPieces(userId, version) {
  const [pieces, setPieces] = useState(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    setPieces(null)
    setFailed(false)
    async function load() {
      try {
        const rows = await readUserPieces(userId)
        if (active) setPieces(rows)
      } catch {
        if (active) setFailed(true)
      }
    }
    load()
    return () => { active = false }
  }, [userId, version])
  return { pieces, failed }
}

// قائمة منسدلة لاختيار قطعة ويظهر بجانب كل قطعة مكانها الحالي
function PieceMoveSelect({ pieces, collections, showSource = false, value, onChange, disabled }) {
  const { t, language } = useContext(LanguageContext)
  return <select disabled={disabled} value={value} onChange={event => onChange(event.target.value)}>
    <option value="">{t('choosePieceToMove')}</option>
    {pieces.map(piece => {
      const key = inventoryKey(piece)
      const label = savedPieceLabel(piece, language)
      const source = isPieceCategory(piece.category) && piece.collection_id == null ? t(piece.category)
        : collections?.find(row => row.id === piece.collection_id)?.name ?? t('uncategorized')
      return <option key={key} value={key} dir="auto">
        {label.name} · {label.gem_type}{showSource ? ` (${source})` : ''}
      </option>
    })}
  </select>
}
// التنقل بين المجموعات
function CatalogMovePanel({ pieces, placement, collections, userId, refreshPieces }) {
  const { t } = useContext(LanguageContext)
  const [pieceId, setPieceId] = useState('')
  const [destination, setDestination] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const selected = pieces?.find(piece => inventoryKey(piece) === pieceId)
  const validDestination = destination !== placement && (isPieceCategory(destination) ||
    collections?.some(row => collectionPlacement(row.id) === destination))

  async function submit(event) {
    event.preventDefault()
    if (busy || !selected || !validDestination) return
    setBusy(true)
    setStatus('')
    try {
      await movePiece(selected, destination, userId)
      setPieceId('')
      setDestination('')
      setStatus('pieceMoved')
    } catch {
      setStatus('pieceMoveFailed')
    } finally {
      refreshPieces()
      setBusy(false)
    }
  }

  return <>
    {pieces?.length > 0 && <form className="catalog-move" onSubmit={submit}>
      <fieldset disabled={busy}>
        <legend>{t('movePiece')}</legend>
        <label>{t('pieceToMove')}
          <PieceMoveSelect pieces={pieces} value={selected ? pieceId : ''} onChange={setPieceId} />
        </label>
        <label>{t('moveDestination')}
          <select value={validDestination ? destination : ''} onChange={event => setDestination(event.target.value)}>
            <option value="">{t('chooseCategory')}</option>
            {Object.keys(jewelryCatalog).filter(key => key !== placement)
              .map(key => <option value={key} key={key}>{t(key)}</option>)}
            {collections?.filter(row => collectionPlacement(row.id) !== placement).map(row =>
              <option key={row.id} value={collectionPlacement(row.id)} dir="auto">{row.name}</option>)}
          </select>
        </label>
        <button type="submit" disabled={!selected || !validDestination}>{t('movePiece')}</button>
      </fieldset>
    </form>}
    {busy && <p role="status">{t('working')}</p>}
    {status && <p role={status === 'pieceMoved' ? 'status' : 'alert'}>{t(status)}</p>}
  </>
}

function CatalogSavedCard({ piece, inCategory, collectionName, onChoose }) {
  const { t, language } = useContext(LanguageContext)
  const label = savedPieceLabel(piece, language)
  const navigate = useNavigate()
  return <li className={inCategory ? 'catalog-card catalog-saved-card' : undefined}>
    <SavedPieceImage piece={piece} sketchOnDownloadFailure />
    <div className={inCategory ? 'catalog-card-content' : 'piece-details'}>
      {inCategory && <p className="catalog-stone"><bdi>{label.gem_type}</bdi></p>}
      <h3><bdi>{label.name}</bdi></h3>
      {!inCategory && <p><bdi>{label.gem_type}</bdi></p>}
      <PieceCategory category={piece.category} collectionName={collectionName} />
      <div className="piece-actions catalog-piece-actions">
        <button type="button" aria-label={`${t('edit')}: ${label.name}`}
          onClick={() => {
            onChoose(piece.id == null ? { designKey: piece.catalog_key, category: piece.category }
              : { editId: piece.id })
            navigate('/gems')
          }}>{t('edit')}</button>
      </div>
    </div>
  </li>
}

function CatalogCollectionRoute({ failed, ...props }) {
  const { t } = useContext(LanguageContext)
  const { collectionId } = useParams()
  const collection = props.collections?.find(row => String(row.id) === collectionId)
  if (collection) return <CatalogGroup key={collection.id} {...props}
    title={<bdi className="catalog-collection-title">{collection.name}</bdi>}
    placement={collectionPlacement(collection.id)} collectionName={collection.name} />
  return <GemScreen title={t('collections')}>
    {!failed && (props.collections === null ? <p role="status">{t('loadingCollections')}</p>
      : <p>{t('catalogCollectionNotFound')}</p>)}
  </GemScreen>
}

function JewelryCatalog({ category, ...props }) {
  const { t } = useContext(LanguageContext)
  return <CatalogGroup {...props} placement={category} title={t(category)} inCategory />
}

function CatalogGroup({ inventory, piecesFailed, placement, collections, userId, refreshPieces,
  title, collectionName, inCategory = false, onChoose }) {
  const { t } = useContext(LanguageContext)
  const pieces = inventory?.filter(piece => piecePlacement(piece) === placement)
  return <GemScreen title={title}>
    <CatalogMovePanel {...{ pieces, placement, collections, userId, refreshPieces }} />
    {piecesFailed ? <>
      <p className="gem-note" role="alert">{t('gemLoadError')}</p>
      <button type="button" onClick={refreshPieces}>{t('retryCollections')}</button>
    </> : !pieces ? <p className="gem-note" role="status">{t('loadingGems')}</p>
      : pieces.length === 0 ? <p className="gem-note">{t('noCollectionMembers')}</p>
      : <ul className={inCategory ? 'catalog-grid' : 'piece-grid catalog-readonly'}>
        {pieces.map(piece => <CatalogSavedCard key={inventoryKey(piece)}
          {...{ piece, inCategory, collectionName, onChoose }} />)}
      </ul>}
  </GemScreen>
}
          //صورة تصميم، وإن فشل تحميلها نعرض رسمًا بسيطًا بدل صورة مكسورة.
function JewelryImage({ src, title, category, color }) {
  const [failedSrc, setFailedSrc] = useState(null)
  if (!src || src === failedSrc) return <JewelrySketch category={category} color={color} />
  return <div className="catalog-photo">
    <img src={src} alt={title} width="880" height="880" loading="lazy" decoding="async"
      onError={() => setFailedSrc(src)} />
  </div>
}

// رسومات مبسطة للفئات، وليست صورًا للقطع أو ادعاءً عن المواد المستخدمة.
function JewelrySketch({ category, color }) {
  return <div className="catalog-sketch" aria-hidden="true">
    <svg viewBox="0 0 160 98" width="160" height="98" fill="none">
      <circle cx="80" cy="49" r="37" fill={color} opacity=".13" />
      <g stroke="#edc684" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        {category === 'rings' && <>
          <ellipse cx="80" cy="59" rx="22" ry="25" /><ellipse cx="80" cy="60" rx="17" ry="20" />
          <path d="M68 34 74 24h12l6 10-12 14z" fill={color} /><path d="M68 34h24m-16-10-3 10 7 14 7-14-3-10" stroke="#243d36" opacity=".6" />
        </>}
        {category === 'sets' && <>
          <path d="M66 21c0 16 5 26 14 34 9-8 14-18 14-34" /><path d="M80 54v8m0 0 7 9-7 9-7-9z" fill={color} />
          <path d="M51 39c0-8 9-8 9 0m-5 1v5m0 0 5 6-5 6-5-6zm45-6c0-8 9-8 9 0m-4 1v5m0 0 5 6-5 6-5-6z" fill={color} />
        </>}
        {category === 'necklaces' && <>
          <path d="M48 21c3 17 18 35 32 43 14-8 29-26 32-43M52 22c4 13 16 29 28 37 12-8 24-24 28-37" />
          <path d="M80 64v5m0 0 8 8-8 10-8-10z" fill={color} />
        </>}
        {category === 'bracelets' && <>
          <ellipse cx="80" cy="55" rx="39" ry="21" /><ellipse cx="80" cy="58" rx="36" ry="21" />
          {[55, 67, 80, 93, 105].map((x,i) => <circle key={x} cx={x} cy={[44,38,36,38,44][i]} r="5" fill={color} />)}
        </>}
        {!isPieceCategory(category) && <>
          <path d="M57 40l10-14h26l10 14-23 33z" fill={color} />
          <path d="M57 40h46m-35 0 12 33 12-33m-24 0 12-14 12 14" stroke="#243d36" />
        </>}
        <path d="M31 49h8m-4-4v8m86 11h8m-4-4v8" opacity=".7" />
      </g>
    </svg>
  </div>
}
// اعدادت صور قطع المجوهرات 
const pieceColumns = 'id, name, gem_type, category, image_path, collection_id, catalog_key'
const piecePhotoBucket = 'jewelry-piece-photos'
const photoTypes = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }
const maxPhotoBytes = 5 * 1024 * 1024

function isPieceCategory(value) {
  return Object.hasOwn(jewelryCatalog, value)
}

function PieceCategory({ category, collectionName }) {
  const { t } = useContext(LanguageContext)
  const name = collectionName ?? (isPieceCategory(category) ? t(category) : t('uncategorized'))
  return <small className="piece-category"><bdi>{name}</bdi></small>
}

function collectionPlacement(id) {
  return `collection:${id}`
}

function PiecePhoto({ path, fallback = null }) {
  // No image element for rows without a photo. A new path starts a new load.
  return path ? <StoredPiecePhoto key={path} path={path} fallback={fallback} /> : fallback
}

function StoredPiecePhoto({ path, fallback }) {
  const { t } = useContext(LanguageContext)
  const [src, setSrc] = useState(null)
  const [failed, setFailed] = useState(false)
  const photoRef = useRef(null)

  useEffect(() => {
    let active = true
    let url
    let observer
    async function load() {
      try {
        // Use the signed-in user's read permission. Never mint a shareable URL.
        const { data, error } = await supabase.storage.from(piecePhotoBucket).download(path)
        if (error || !data) throw error ?? new Error('No photo returned')
        if (!active) return
        url = URL.createObjectURL(data)
        setSrc(url)
      } catch {
        if (active) setFailed(true)
      }
    }
    if (typeof IntersectionObserver === 'undefined') load()
    else {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect()
          load()
        }
      }, { rootMargin: '160px' })
      observer.observe(photoRef.current)
    }
    return () => {
      active = false
      observer?.disconnect()
      if (url) URL.revokeObjectURL(url)
    }
  }, [path])

  if (failed && fallback) return fallback
  return <div ref={photoRef} className="piece-photo" aria-hidden={!src && !failed ? true : undefined}>
    {failed ? <small className="piece-photo-fallback">{t('photoUnavailable')}</small>
      : src && <img src={src} alt="" decoding="async" onError={() => setFailed(true)} />}
  </div>
}

function expectedPhoto(query, path) {
  // A concurrent replacement must not leave a deleted image on another tab's row.
  return path ? query.eq('image_path', path) : query.is('image_path', null)
}

async function cleanupPiecePhoto(userId, path) {
  if (!path) return true
  if (!path.startsWith(`${userId}/`)) return false
  try {
    const { data, error } = await supabase.storage.from(piecePhotoBucket).remove([path])
    return !error && Boolean(data?.some(file => file.name === path))
  } catch {
    return false
  }
}
// صفحة ( مجوهراتي ) 
function GemList({ draft, clearDraft, userId, collections, onPiecesChange }) {
  const { t, language } = useContext(LanguageContext)
  const [gems, setGems] = useState(null)
  const [name, setName] = useState('')
  const [type, setType] = useState('')
  const [designKey, setDesignKey] = useState(() => draft?.designKey ?? null)
  const [editedLabel, setEditedLabel] = useState(false)
  const [placement, setPlacement] = useState(() => draft?.category ?? '')
  const [placementChanged, setPlacementChanged] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [photoError, setPhotoError] = useState('')
  const photoInput = useRef(null)
  const pendingEditId = useRef(draft?.editId ?? null)
  const [editId, setEditId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [warning, setWarning] = useState('')
  const [version, setVersion] = useState(0)
  const editing = gems?.find(gem => gem.id === editId)
  const draftDesign = catalogDesignsByKey.get(designKey)
  const label = editedLabel ? { name, gem_type: type }
    : editing ? savedPieceLabel(editing, language)
    : draftDesign ? designFields(draftDesign, language === 'ar' ? 0 : 1) : { name, gem_type: type }

  function changeLabel(field, value) {
    if (!editedLabel) {
      setName(label.name)
      setType(label.gem_type)
      setEditedLabel(true)
    }
    if (field === 'name') setName(value)
    else setType(value)
  }
  const collectionsByPlacement = new Map(collections?.map(collection => [collectionPlacement(collection.id), collection]))
  const selectedCollection = collectionsByPlacement.get(placement)

  useEffect(() => { if (draft) clearDraft(null) }, [draft, clearDraft])

  // نقرأ القائمة من القاعدة أول مرة وبعد كل تغيير ناجح.
  useEffect(() => {
    let active = true
    async function load() {
      try {
        const rows = await readUserPieces(userId)
        if (!active) return
        setGems(rows)
        if (pendingEditId.current !== null) {
          const gem = rows.find(row => row.id === pendingEditId.current)
          pendingEditId.current = null
          if (gem) startEdit(gem)
          else setError('gemEditUnavailable')
        }
      } catch {
        if (active) setError('gemLoadError')
      }
    }
    load()
    return () => { active = false }
  }, [userId, version])

  useEffect(() => {
    if (editId !== null || designKey) document.getElementById('piece-name')?.focus()
  }, [editId, designKey])

  function clearPhoto() {
    if (photoInput.current) photoInput.current.value = ''
    setPhoto(null)
    setPhotoError('')
  }

  function clearForm() {
    setDesignKey(null)
    setName('')
    setType('')
    setEditedLabel(false)
    setPlacement('')
    setPlacementChanged(false)
    setEditId(null)
    clearPhoto()
    setError('')
  }
// فحص الصور قبل رفعها
  function choosePhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const issue = file.size > maxPhotoBytes ? 'photoTooLarge'
      : !file.size || !Object.hasOwn(photoTypes, file.type) ? 'photoWrongType' : ''
    setPhoto(issue ? null : file)
    setPhotoError(issue)
    if (issue) event.target.value = ''
  }

  function refresh() {
    setGems(null)
    setVersion(v => v + 1)
  }

  async function save(event) {
    event.preventDefault()
    if (busy || gems === null || photoError) return
    const category = isPieceCategory(placement) ? placement : null
    const fields = editedLabel || !editing
      ? { name: label.name.trim(), gem_type: label.gem_type.trim() }
      : { name: editing.name, gem_type: editing.gem_type }
    if (!fields.name || !fields.gem_type || (!category && !selectedCollection)) {
      setError('requiredGemFields')
      return
    }
    if (editId !== null && !editing) {
      setError('saveFailed')
      return
    }
    const design = editing ? savedPieceDesign(editing) : draftDesign
    if (design) fields.catalog_key = design.key
    if (!editing || placementChanged) Object.assign(fields, placementFields(placement))
    setBusy(true)
    setError('')
    setWarning('')
    let uploadedPath
    try {
      if (draftDesign && findSavedDesign(await readUserPieces(userId), draftDesign.key)) {
        setError('pieceMoveFailed')
        return
      }
      if (photo) {
        try {
          const candidate = `${userId}/${crypto.randomUUID()}.${photoTypes[photo.type]}`
          const { data, error } = await supabase.storage.from(piecePhotoBucket).upload(candidate, photo, {
            contentType: photo.type, upsert: false,
          })
          if (error || data?.path !== candidate) throw error ?? new Error('Photo upload not confirmed')
          uploadedPath = candidate
          fields.image_path = uploadedPath
        } catch {
          setError('photoUploadFailed')
          return
        }
      }
      const table = supabase.from('gems')
      let query = editing ? table.update(fields).eq('id', editing.id) : table.insert(fields)
      if (editing && placementChanged) {
        query = sameField(sameField(query, 'category', editing.category), 'collection_id', editing.collection_id)
      }
      if (editing && uploadedPath) query = expectedPhoto(query, editing.image_path)
      const { data, error, status } = await query.select('id').single()
      if (error || !data) {
        // A rejected write can be cleaned up. With network uncertainty, keep the
        // upload rather than risk taking away a photo from a committed row.
        if (uploadedPath && (status === 400 || status === 401 || status === 403 || status === 409 || status === 406)) {
          if (!await cleanupPiecePhoto(userId, uploadedPath)) setWarning('photoCleanupFailed')
        }
        throw error ?? new Error('Piece save not confirmed')
      }
      if (uploadedPath && !await cleanupPiecePhoto(userId, editing?.image_path)) setWarning('photoCleanupFailed')
      clearForm()
      onPiecesChange()
      refresh()
    } catch {
      setError('saveFailed')
    } finally {
      setBusy(false)
    }
  }

  async function remove(gem) {
    if (busy || !window.confirm(t('deleteConfirm').replace('{name}', () => `\u2068${savedPieceLabel(gem, language).name}\u2069`))) return
    setBusy(true)
    setError('')
    setWarning('')
    try {
      const query = supabase.from('gems').delete().eq('id', gem.id)
      const { data, error } = await expectedPhoto(query, gem.image_path).select('id').single()
      if (error || !data) throw error ?? new Error('Piece deletion not confirmed')
      if (!await cleanupPiecePhoto(userId, gem.image_path)) setWarning('photoCleanupFailed')
      if (editId === gem.id) clearForm()
      onPiecesChange()
      refresh()
    } catch (err) {
      setError(err?.code === '23503' ? 'linkedLoan' : 'deleteFailed')
    } finally {
      setBusy(false)
    }
  }

  function startEdit(gem) {
    setDesignKey(null)
    setName(gem.name)
    setType(gem.gem_type)
    setEditedLabel(false)
    setPlacement(gem.collection_id != null ? collectionPlacement(gem.collection_id)
      : isPieceCategory(gem.category) ? gem.category : '')
    setPlacementChanged(false)
    setEditId(gem.id)
    clearPhoto()
    setError('')
    document.getElementById('piece-name')?.focus()
  }

  function editDesign(piece) {
    clearForm()
    setDesignKey(piece.catalog_key)
    setPlacement(piece.category)
    document.getElementById('piece-name')?.focus()
  }

  if (gems === null) return error ? <p role="alert">{t(error)}</p> : <p role="status">{t('loadingGems')}</p>

  // Match the category and collection tabs. A saved design replaces its
  // catalog card; opening this page does not create or move any pieces.
  const inventory = catalogInventory(gems)
  const count = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en').format(inventory.length)

  return (
    <>
      <form className="piece-form" onSubmit={save} noValidate>
        <fieldset disabled={busy}>
          <legend>{t(editId !== null || draftDesign ? 'editGem' : 'addGem')}</legend>
          <label>{t('gemName')} <input id="piece-name" dir="auto" value={label.name} onChange={e => changeLabel('name', e.target.value)} required /></label>
          <label>{t('gemType')} <input dir="auto" value={label.gem_type} onChange={e => changeLabel('type', e.target.value)} required /></label>
          <label>{t('pieceCategory')}
            <select id="piece-placement" value={placement} onChange={event => {
              setPlacement(event.target.value)
              setPlacementChanged(true)
            }} required>
              <option value="" disabled>{t('chooseCategory')}</option>
              {Object.keys(jewelryCatalog).map(key => <option value={key} key={key}>{t(key)}</option>)}
              {placement.startsWith('collection:') && !selectedCollection &&
                <option value={placement} disabled>{t(collections === null ? 'loadingCollections' : 'catalogCollectionNotFound')}</option>}
              {collections?.length > 0 && <optgroup label={t('collections')}>
                {collections.map(collection => <option key={collection.id} value={collectionPlacement(collection.id)} dir="auto">
                  {collection.name}
                </option>)}
              </optgroup>}
            </select>
          </label>
          <div className="piece-photo-field">
            <span id="piece-photo-label">{t('optionalPhoto')}</span>
            <input ref={photoInput} id="piece-photo-input" type="file" hidden aria-labelledby="piece-photo-label"
              accept={Object.keys(photoTypes).join(',')} onChange={choosePhoto} />
            <div className="piece-actions">
              <button type="button" aria-describedby="piece-photo-help" onClick={() => photoInput.current?.click()}>
                {t(editing?.image_path ? 'replacePhoto' : 'choosePhoto')}
              </button>
              {(photo || photoError) && <button type="button" onClick={clearPhoto}>{t('clearNewPhoto')}</button>}
            </div>
            <small id="piece-photo-help">{t('photoHelp')}</small>
            {photo && <small><bdi>{photo.name}</bdi></small>}
            {photoError && <small role="alert">{t(photoError)}</small>}
          </div>
          <div className="piece-actions piece-form-actions">
            <button type="submit">{t(editId !== null || draftDesign ? 'saveChanges' : 'add')}</button>
            {(editId !== null || draftDesign) && <button type="button" onClick={clearForm}>{t('cancel')}</button>}
          </div>
        </fieldset>
      </form>
      {busy && <p role="status">{t('working')}</p>}
      {error && <p role="alert">{t(error)}</p>}
      {warning && <p role="alert">{t(warning)}</p>}
      <section aria-labelledby="inventory-heading">
        <h2 id="inventory-heading">{t('allPieces')} ({count})</h2>
        <ul className="piece-grid">
          {inventory.map(gem => {
            const display = savedPieceLabel(gem, language)
            const saved = gem.id != null
            return <li key={inventoryKey(gem)}>
                <SavedPieceImage piece={gem} />
                <div className="piece-details">
                  <h3><bdi>{display.name}</bdi></h3>
                  <p><bdi>{display.gem_type}</bdi></p>
                  <PieceCategory category={gem.collection_id == null ? gem.category : null}
                    collectionName={collectionsByPlacement.get(collectionPlacement(gem.collection_id))?.name} />
                  <div className="piece-actions">
                    <button type="button" disabled={busy} aria-label={`${t('edit')}: ${display.name}`}
                      onClick={() => saved ? startEdit(gem) : editDesign(gem)}>{t('edit')}</button>
                    {saved && <button type="button" disabled={busy} aria-label={`${t('remove')}: ${display.name}`}
                      onClick={() => remove(gem)}>{t('remove')}</button>}
                  </div>
                </div>
              </li>
          })}
        </ul>
      </section>
    </>
  )
}
// القاموس (نصوص)  
// النسخة العربية 
const words = {
  ar: {
    brand: "دفتر المجوهرات",
    navigation: "أقسام التطبيق",
    darkMode: "الوضع الداكن",
    changeLanguage: "تغيير اللغة إلى الإنجليزية",
    gems: "مجوهراتي",
    collections: "المجموعات",
    loans: "الإعارات",
    gemsNote: "هنا كل قطعك، الأساسية والمضافة. كل قطعة تبقى في فئتها أو مجموعتها الحالية.",
    collectionsNote: "رتّبي مجوهراتك في مجموعات بحسب المناسبة أو التصميم.",
    moveIntoCollection: "انقلي قطعة إلى هنا",
    moveHere: "نقل إلى هنا",
    noPiecesToMove: "ما فيه قطع ثانية للنقل.",
    choosePieceToMove: "اختاري قطعة",
    movePiece: "نقل القطعة",
    pieceToMove: "القطعة",
    moveDestination: "المكان الجديد",
    pieceMoved: "تم نقل القطعة.",
    pieceMoveFailed: "ما تأكّد النقل. تأكدي من مكان القطعة الحالي وجرّبي مرة ثانية.",
    loansNote: "سجّلي لمن أُعيرت كل قطعة وتابعي موعد إرجاعها.",
    checkingAuth: "جارٍ التحقق من تسجيل الدخول...",
    signIn: "سجّلي الدخول لعرض مجوهراتك وإدارتها.",
    addCollection: "إضافة مجموعة",
    collectionName: "اسم المجموعة",
    description: "الوصف (اختياري)",
    savedCollections: "المجموعات المسجّلة",
    editCollection: "تعديل المجموعة",
    deleteCollection: "حذف المجموعة",
    loadingCollections: "جارٍ تحميل المجموعات والقطع...",
    collectionsLoadFailed: "ما قدرنا نحمّل المجموعات والقطع.",
    retryCollections: "حاولي مرة ثانية",
    noCollections: "ما عندك مجموعات محفوظة للحين.",
    requiredCollectionName: "اكتبي اسم المجموعة.",
    duplicateCollection: "عندك مجموعة بهذا الاسم. اختاري اسمًا ثانيًا.",
    collectionSaved: "تم حفظ المجموعة.",
    collectionDeleted: "تم حذف المجموعة.",
    collectionSaveFailed: "تعذّر تأكيد الحفظ. تحقّقي من القائمة بعد التحديث قبل المحاولة مرة ثانية.",
    collectionDeleteFailed: "تعذّر تأكيد الحذف. تحقّقي من القائمة بعد التحديث قبل المحاولة مرة ثانية.",
    collectionDeleteConfirm: "تحذفين المجموعة «{name}»؟",
    collectionStillLinked: "القاعدة منعت الحذف لأن فيه قطعة مرتبطة بالمجموعة. فكّي ارتباطها أولًا.",
    collectionDeleteRule: "انقلي كل القطع إلى مكان آخر قبل حذف المجموعة.",
    collectionMembers: "قطع المجموعة",
    noCollectionMembers: "ما فيه قطع في هالمجموعة للحين.",
    chooseUnassignedGem: "قطعة بدون مجموعة",
    linkGem: "إضافة للمجموعة",
    unlinkGem: "فك ارتباط القطعة",
    gemLinked: "تمت إضافة القطعة للمجموعة.",
    gemUnlinked: "تم فك الارتباط. القطعة ما زالت محفوظة.",
    membershipFailed: "تعذّر تأكيد تغيير ارتباط القطعة. تحقّقي من القائمة بعد التحديث.",
    noUnassignedGems: "كل القطع المحفوظة مرتبطة بمجموعات. للنقل، فكّي الارتباط أولًا.",
    saveGemFirst: "أضيفي قطعة من صفحة مجوهراتي قبل ربطها بالمجموعة.",
    addLoan: "تسجيل إعارة",
    gem: "قطعة المجوهرات",
    chooseGem: "اختاري قطعة محفوظة",
    borrower: "اسم المستعير",
    loanDate: "تاريخ الإعارة",
    dueDate: "موعد الإرجاع (اختياري)",
    savedLoans: "الإعارات المسجّلة",
    editLoan: "تعديل الإعارة",
    deleteLoan: "حذف الإعارة",
    loadingLoans: "جارٍ تحميل الإعارات والقطع...",
    loansLoadFailed: "ما قدرنا نحمّل الإعارات والقطع.",
    noLoans: "ما عندك إعارات محفوظة للحين.",
    loanFromDesigns: "من التصاميم",
    chooseLoanPiece: "اختاري قطعة",
    loanOnLoanOption: "مُعارة حاليًا",
    loanAvailabilityHint: "القطع المُعارة تصير متاحة بعد تسجيل إرجاعها.",
    loanGemAlreadyOpen: "هالقطعة مُعارة حاليًا. سجّلي إرجاعها قبل إعارتها مرة ثانية.",
    loanRequired: "اختاري قطعة واكتبي اسم المستعير وحددي تاريخ الإعارة.",
    loanDateOrder: "موعد الإرجاع وتاريخ الإرجاع الفعلي ما يقدرون يكونون قبل تاريخ الإعارة.",
    loanGemUnavailable: "القطعة المحددة ما عادت متاحة. تحقّقي من القائمة واختاري قطعة محفوظة.",
    loanUnknownGem: "اسم القطعة غير متاح",
    dueDateLabel: "موعد الإرجاع",
    returnDateLabel: "تاريخ الإرجاع الفعلي",
    returnDateOptional: "تاريخ الإرجاع الفعلي (اختياري)",
    markReturnedToday: "تسجيل الإرجاع اليوم",
    loanOpen: "مفتوحة",
    loanOverdue: "متأخرة",
    loanReturned: "أُرجعت القطعة",
    loanSaved: "تم حفظ الإعارة.",
    loanReturnSaved: "تم تسجيل إرجاع القطعة. سجل الإعارة ما زال محفوظًا.",
    loanDeleted: "تم حذف الإعارة. القطعة ما زالت محفوظة.",
    loanSaveFailed: "تعذّر تأكيد الحفظ. تحقّقي من القائمة بعد التحديث قبل المحاولة مرة ثانية.",
    loanDeleteFailed: "تعذّر تأكيد الحذف. تحقّقي من القائمة بعد التحديث قبل المحاولة مرة ثانية.",
    loanDeleteConfirm: "تحذفين إعارة «{name}»؟ السجل ينحذف، لكن القطعة تبقى محفوظة. إذا رجعت القطعة، سجّلي الإرجاع بدل الحذف.",
    addGem: "إضافة قطعة",
    editGem: "تعديل قطعة",
    gemName: "اسم قطعة المجوهرات",
    gemType: "نوع الحجر الكريم",
    add: "إضافة",
    saveChanges: "حفظ التعديل",
    cancel: "إلغاء",
    edit: "تعديل",
    remove: "حذف",
    working: "جارٍ تنفيذ العملية...",
    loadingGems: "جارٍ تحميل قطع المجوهرات...",
    allPieces: "كل القطع",
    gemLoadError: "ما قدرنا نعرض القطع. حدّثي الصفحة وحاولي مرة ثانية.",
    linkedLoan: "ما تنحذف هالقطعة لأنها مرتبطة بإعارة.",
    saveFailed: "ما تم الحفظ. حدّثي الصفحة وتحققي من القائمة قبل المحاولة مرة ثانية.",
    deleteFailed: "ما تم الحذف. حدّثي الصفحة وتحققي من القائمة قبل المحاولة مرة ثانية.",
    requiredGemFields: "اكتبي اسم القطعة ونوع الحجر الكريم واختاري فئة أو مجموعة.",
    pieceCategory: "فئة القطعة",
    chooseCategory: "اختاري فئة أو مجموعة",
    uncategorized: "بدون فئة",
    optionalPhoto: "صورة القطعة (اختياري)",
    choosePhoto: "اختاري صورة",
    replacePhoto: "استبدال الصورة",
    clearNewPhoto: "إلغاء اختيار الصورة",
    photoHelp: "JPG أو PNG أو WebP أو GIF، بحد أقصى ٥ ميغابايت.",
    photoTooLarge: "الصورة أكبر من ٥ ميغابايت. اختاري صورة أصغر أو ألغِي اختيار الصورة.",
    photoWrongType: "اختاري ملف صورة بصيغة JPG أو PNG أو WebP أو GIF.",
    photoUnavailable: "الصورة غير متاحة",
    photoUploadFailed: "ما قدرنا نرفع الصورة. تحقّقي من الاتصال أو ألغِي اختيار الصورة وحاولي مرة ثانية.",
    photoCleanupFailed: "ما قدرنا نؤكد حذف ملف الصورة من التخزين. تحقّقي منه في Supabase.",
    deleteConfirm: "تحذفين قطعة المجوهرات «{name}»؟",
    catalogCategories: "فئات التصاميم",
    recentlyAdded: "المضافة حديثاً",
    collectionTabsLoadFailed: "ما قدرنا نحمّل تبويبات مجموعاتك. حدّثي الصفحة وحاولي مرة ثانية.",
    catalogCollectionNotFound: "المجموعة غير موجودة.",
    rings: "الخواتم",
    sets: "الأطقم",
    necklaces: "العقود",
    bracelets: "الأساور",
    gemEditUnavailable: "هالقطعة ما عادت متاحة للتعديل. تحقّقي من قائمتك.",
    myJewelry: "مجوهراتي المحفوظة",
  },

  // النسخة الانجليزية 
  en: {
    brand: "Jewelry Journal",
    navigation: "App sections",
    darkMode: "Dark mode",
    changeLanguage: "Switch language to Arabic",
    gems: "My jewelry",
    collections: "Collections",
    loans: "Loans",
    gemsNote: "See all your jewelry here, including original designs and pieces you added. Each piece stays in its current category or collection.",
    collectionsNote: "Organize your jewelry into collections by occasion or design.",
    moveIntoCollection: "Move a piece here",
    moveHere: "Move here",
    noPiecesToMove: "There are no other pieces to move.",
    choosePieceToMove: "Choose a piece",
    movePiece: "Move piece",
    pieceToMove: "Piece",
    moveDestination: "New location",
    pieceMoved: "Piece moved.",
    pieceMoveFailed: "The move was not confirmed. Check the current location and try again.",
    loansNote: "Record who borrowed each piece and track when it is due.",
    checkingAuth: "Checking sign-in…",
    signIn: "Sign in to view and manage your jewelry.",
    addCollection: "Add collection",
    collectionName: "Collection name",
    description: "Description (optional)",
    savedCollections: "Saved collections",
    editCollection: "Edit collection",
    deleteCollection: "Delete collection",
    loadingCollections: "Loading collections and jewelry…",
    collectionsLoadFailed: "Could not load collections and jewelry.",
    retryCollections: "Try again",
    noCollections: "You have no saved collections yet.",
    requiredCollectionName: "Enter a collection name.",
    duplicateCollection: "You already have a collection with this name. Choose another name.",
    collectionSaved: "Collection saved.",
    collectionDeleted: "Collection deleted.",
    collectionSaveFailed: "Could not confirm the save. Check the refreshed list before trying again.",
    collectionDeleteFailed: "Could not confirm deletion. Check the refreshed list before trying again.",
    collectionDeleteConfirm: "Delete the collection “{name}”?",
    collectionStillLinked: "The database blocked deletion because a piece is linked. Unlink it first.",
    collectionDeleteRule: "Move all pieces to another location before deleting this collection.",
    collectionMembers: "Pieces in this collection",
    noCollectionMembers: "No pieces in this collection yet.",
    chooseUnassignedGem: "Piece without a collection",
    linkGem: "Add to collection",
    unlinkGem: "Unlink piece",
    gemLinked: "Piece added to the collection.",
    gemUnlinked: "Piece unlinked. It is still saved.",
    membershipFailed: "Could not confirm the change to this piece. Check the refreshed list.",
    noUnassignedGems: "All saved pieces are in collections. To move one, unlink it first.",
    saveGemFirst: "Save a piece on the My jewelry page before adding it to a collection.",
    addLoan: "Record a loan",
    gem: "Jewelry piece",
    chooseGem: "Choose a saved piece",
    borrower: "Borrower name",
    loanDate: "Loan date",
    dueDate: "Due date (optional)",
    savedLoans: "Saved loans",
    editLoan: "Edit loan",
    deleteLoan: "Delete loan",
    loadingLoans: "Loading loans and jewelry…",
    loansLoadFailed: "Could not load loans and jewelry.",
    noLoans: "You have no saved loans yet.",
    loanFromDesigns: "From the designs",
    chooseLoanPiece: "Choose a piece",
    loanOnLoanOption: "Currently on loan",
    loanAvailabilityHint: "A piece becomes available once you record its return.",
    loanGemAlreadyOpen: "This piece is currently on loan. Record its return before lending it again.",
    loanRequired: "Choose a piece and enter a borrower name and loan date.",
    loanDateOrder: "The due date and return date cannot be before the loan date.",
    loanGemUnavailable: "The selected piece is no longer available. Check the list and choose a saved piece.",
    loanUnknownGem: "Piece name unavailable",
    dueDateLabel: "Due date",
    returnDateLabel: "Actual return date",
    returnDateOptional: "Actual return date (optional)",
    markReturnedToday: "Mark returned today",
    loanOpen: "Open",
    loanOverdue: "Overdue",
    loanReturned: "Returned",
    loanSaved: "Loan saved.",
    loanReturnSaved: "Return recorded. The loan record is still saved.",
    loanDeleted: "Loan deleted. The piece is still saved.",
    loanSaveFailed: "Could not confirm the save. Check the refreshed list before trying again.",
    loanDeleteFailed: "Could not confirm deletion. Check the refreshed list before trying again.",
    loanDeleteConfirm: "Delete the loan for “{name}”? This removes the record but keeps the piece. If the piece came back, record its return instead.",
    addGem: "Add piece",
    editGem: "Edit piece",
    gemName: "Jewelry piece name",
    gemType: "Gemstone type",
    add: "Add",
    saveChanges: "Save changes",
    cancel: "Cancel",
    edit: "Edit",
    remove: "Delete",
    working: "Saving your changes…",
    loadingGems: "Loading your jewelry…",
    allPieces: "All pieces",
    gemLoadError: "Could not load your jewelry. Refresh the page and try again.",
    linkedLoan: "This piece cannot be deleted because it is linked to a loan.",
    saveFailed: "Could not save. Refresh and check the list before trying again.",
    deleteFailed: "Could not delete. Refresh and check the list before trying again.",
    requiredGemFields: "Enter a piece name and gemstone type, and choose a category or collection.",
    pieceCategory: "Piece category",
    chooseCategory: "Choose a category or collection",
    uncategorized: "Uncategorized",
    optionalPhoto: "Piece photo (optional)",
    choosePhoto: "Choose photo",
    replacePhoto: "Replace photo",
    clearNewPhoto: "Clear photo selection",
    photoHelp: "JPG, PNG, WebP, or GIF, up to 5 MB.",
    photoTooLarge: "The photo is over 5 MB. Choose a smaller image or clear the selection.",
    photoWrongType: "Choose a JPG, PNG, WebP, or GIF image.",
    photoUnavailable: "Photo unavailable",
    photoUploadFailed: "Could not upload the photo. Check your connection or clear the photo selection and try again.",
    photoCleanupFailed: "Could not confirm removal of the image file from storage. Check it in Supabase.",
    deleteConfirm: "Delete the jewelry piece “{name}”?",
    catalogCategories: "Design categories",
    recentlyAdded: "Recently added",
    collectionTabsLoadFailed: "Could not load your collection tabs. Refresh the page and try again.",
    catalogCollectionNotFound: "This collection was not found.",
    rings: "Rings",
    sets: "Sets",
    necklaces: "Necklaces",
    bracelets: "Bracelets",
    gemEditUnavailable: "That piece is no longer available to edit. Check your list.",
    myJewelry: "My saved jewelry",
  },
}
