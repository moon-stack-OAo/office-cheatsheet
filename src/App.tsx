import {Minimize2} from 'lucide-react'
import type {AppKey} from './types'
import {usePrefs} from './context/PrefsContext'
import {useUserData} from './context/UserDataContext'
import {useAppToast} from './context/ToastContext'
import {useAppsData} from './hooks/useAppsData'
import {useAppShellState} from './hooks/useAppShellState'
import {useCategoryManager} from './hooks/useCategoryManager'
import {useClipboard} from './hooks/useClipboard'
import {useEntryFilters} from './hooks/useEntryFilters'
import {useEntryLifecycle} from './hooks/useEntryLifecycle'
import {useKeyboardNav} from './hooks/useKeyboardNav'
import TopBar from './components/TopBar'
import AppTabs from './components/AppTabs'
import Toolbar from './components/Toolbar'
import Sidebar from './components/Sidebar'
import ContentViews from './components/ContentViews'
import AddEntryModal from './components/AddEntryModal'
import NoteModal from './components/NoteModal'
import BatchImportModal from './components/BatchImportModal'
import DailyPickModal from './components/DailyPickModal'
import ShortcutsHelpModal from './components/ShortcutsHelpModal'
import Toast from './components/Toast'

export default function App() {
  const { apps, loading } = useAppsData()
  // theme / locale / t：loading、沉浸式、过滤器与分类管理
  const { theme, locale, t } = usePrefs()
  const {
    favs, replaceFavs,
    custom, addCustom, removeCustom, updateEntryCategory, replaceCustom,
    customCategories, addCategory, removeCategory, replaceCustomCategories,
    entryNotes, setNote, replaceNotes,
    copyCounts, removeCopyCount,
    pushHistory,
  } = useUserData()
  const { pushToast } = useAppToast()

  const {
    appKey, setAppKey,
    category, setCategory,
    query, setQuery,
    onlyFeatured, setOnlyFeatured,
    priorityByFreq, setPriorityByFreq,
    view, setView,
    scope, setScope,
    showAdd, setShowAdd,
    showHistory, setShowHistory,
    noteEntry, setNoteEntry,
    showBatch, setShowBatch,
    immersive, setImmersive,
    showDaily, setShowDaily,
    showHelp, setShowHelp,
    focusIndex, setFocusIndex,
    compareA, setCompareA,
    compareB, setCompareB,
    searchRef,
    commitSearch,
    switchApp: switchAppShell,
    getAnyModalOpen,
  } = useAppShellState({ onCommitSearch: pushHistory })

  const { copySyntax } = useClipboard()

  const {
    appCounts, baseCategories, appEntries, app, filtered, displayEntries,
    exportEntries, dailyEntries, compareEntries, focusEntries, favCount, totalCustom,
  } = useEntryFilters({
    apps, appKey, category, query, onlyFeatured, priorityByFreq,
    view, scope, locale, favs, custom, customCategories, copyCounts, compareA, compareB,
  })

  const {
    addingCategory, setAddingCategory, newCategory, setNewCategory,
    confirmAddCategory, handleDeleteCategory,
  } = useCategoryManager({
    appKey,
    appCategories: app.categories,
    category,
    setCategory,
    custom,
    addCategory,
    removeCategory,
    updateEntryCategory,
    pushToast,
    t,
  })

  const anyModalOpen = getAnyModalOpen(addingCategory)

  useKeyboardNav({
    immersive, anyModalOpen, focusEntries, focusIndex, view, appKey,
    searchRef, copySyntax,
    setImmersive, setShowAdd, setShowHistory, setNoteEntry, setShowBatch,
    setAddingCategory, setShowHelp, setShowDaily, setQuery, setFocusIndex,
  })

  const switchApp = (key: AppKey) => switchAppShell(key, setAddingCategory)

  const { handleImportBackup, handleRemoveCustom, handleSaveNote, handleBatchImport } = useEntryLifecycle({
    replaceFavs, replaceCustom, replaceCustomCategories, replaceNotes,
    addCustom, removeCustom, removeCopyCount, setNote,
    pushToast, t, locale, appKey,
    noteEntry,
    setAppKey, setCategory, setQuery, setOnlyFeatured, setPriorityByFreq,
    setNoteEntry, setShowBatch, setCompareA, setCompareB,
  })

  if (loading) {
    return (
      <div className="app-shell app-loading" data-theme={theme}>
        <div className="loading-spinner" />
        <p>{t.loading}</p>
      </div>
    )
  }

  return (
    <div className={`app-shell ${immersive ? 'immersive' : ''}`} data-theme={theme}>
      <TopBar
        scope={scope}
        exportEntries={exportEntries}
        onScopeChange={setScope}
        onShowDaily={() => setShowDaily(true)}
        onEnterImmersive={() => setImmersive(true)}
      />

      <AppTabs
        apps={apps}
        appKey={appKey}
        appCounts={appCounts}
        totalCustom={totalCustom}
        onSwitchApp={switchApp}
        onShowAdd={() => setShowAdd(true)}
      />

      <Toolbar
        appKey={appKey}
        query={query}
        showHistory={showHistory}
        onlyFeatured={onlyFeatured}
        priorityByFreq={priorityByFreq}
        view={view}
        searchRef={searchRef}
        onQueryChange={setQuery}
        onCommitSearch={commitSearch}
        onShowHistory={setShowHistory}
        onOnlyFeaturedChange={setOnlyFeatured}
        onPriorityByFreqChange={setPriorityByFreq}
        onViewChange={setView}
        onShowHelp={() => setShowHelp(true)}
      />

      <div className="layout">
        <Sidebar
          category={category}
          appEntries={appEntries}
          appCategories={app.categories}
          baseCategories={baseCategories}
          favCount={favCount}
          filteredCount={filtered.length}
          addingCategory={addingCategory}
          newCategory={newCategory}
          onCategoryChange={setCategory}
          onDeleteCategory={handleDeleteCategory}
          onAddingCategoryChange={setAddingCategory}
          onNewCategoryChange={setNewCategory}
          onConfirmAddCategory={confirmAddCategory}
          onImportBackup={handleImportBackup}
          onOpenBatchImport={() => setShowBatch(true)}
        />

        <ContentViews
          category={category}
          view={view}
          appEntries={appEntries}
          filtered={filtered}
          displayEntries={displayEntries}
          compareEntries={compareEntries}
          favCount={favCount}
          focusIndex={focusIndex}
          onRemoveCustom={handleRemoveCustom}
          onEditNote={setNoteEntry}
          onCompareAChange={setCompareA}
          onCompareBChange={setCompareB}
          onResetFilters={() => { setQuery(''); setOnlyFeatured(false); setCategory('全部') }}
        />
      </div>

      {immersive && (
        <button className="immersive-exit" onClick={() => setImmersive(false)} title={t.exitImmersiveTitle}>
          <Minimize2 size={16} strokeWidth={1.5} /> <span>{t.exitImmersive}</span>
        </button>
      )}

      {showAdd && (
        <AddEntryModal
          appKey={appKey}
          categories={app.categories}
          onAdd={addCustom}
          onClose={() => setShowAdd(false)}
        />
      )}
      {noteEntry && (
        <NoteModal
          entry={noteEntry}
          note={entryNotes[noteEntry.id] ?? ''}
          onSave={handleSaveNote}
          onClose={() => setNoteEntry(null)}
        />
      )}
      {showBatch && (
        <BatchImportModal
          appKey={appKey}
          categories={app.categories}
          onImport={handleBatchImport}
          onClose={() => setShowBatch(false)}
        />
      )}
      {showDaily && (
        <DailyPickModal
          entries={dailyEntries}
          onClose={() => setShowDaily(false)}
        />
      )}
      {showHelp && <ShortcutsHelpModal onClose={() => setShowHelp(false)} />}
      <Toast />
    </div>
  )
}
