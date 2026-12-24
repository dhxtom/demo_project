import { useState } from 'react'
import Practice from './Practice.jsx'
import { createTest } from './generateTest.js'

const levels = Array.from({ length: 12 }, (_, i) => i + 1)
const bookUrl = import.meta.env.BASE_URL + 'books/level5/level-5-simple.json'

function Notebook() {
  return (
    <div className="illustration" aria-hidden="true">
      <div className="notebook"><span>Aa</span></div>
      <div className="pencil" />
      <i className="star big">✦</i><i className="star small">✦</i>
    </div>
  )
}

export default function App() {
  const [name, setName] = useState('')
  const [chapters, setChapters] = useState([])
  const [selected, setSelected] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [test, setTest] = useState(null)

  const levelChosen = chapters.length > 0
  const allSelected = levelChosen && selected.length === chapters.length
  const ready = name.trim().length > 0 && selected.length > 0

  async function chooseLevel() {
    if (loading || levelChosen) return
    setLoading(true)
    setError('')
    try {
      const response = await fetch(bookUrl)
      if (!response.ok) throw new Error('Missing book')
      const book = await response.json()
      if (book.level !== 5 || !book.chapters?.length ||
          !book.chapters.every(chapter => Array.isArray(chapter.lessons))) {
        throw new Error('Invalid book')
      }
      setChapters(book.chapters)
    } catch {
      setError('Could not load Level 5. Select level 5 to try again.')
    } finally {
      setLoading(false)
    }
  }

  function toggleChapter(id) {
    setSelected(current => current.includes(id)
      ? current.filter(item => item !== id)
      : [...current, id])
  }

  function startTest(event) {
    event.preventDefault()
    if (!ready) return
    const chosen = chapters.filter(chapter => selected.includes(chapter.id))
    const questions = createTest(chosen)
    if (!questions.length) {
      setError('No questions found. Choose a different chapter.')
      return
    }
    setTest(questions)
    window.scrollTo(0, 0)
  }

  return (
    <div className="shell">
      <header className="brandbar">
        <div className="brand"><span className="logo" aria-hidden="true" />Start College</div>
        <span className="demo">Level 5 demo</span>
      </header>
      <main className="sheet">
        {test ? (
          <Practice questions={test} name={name.trim()} onBack={() => setTest(null)} />
        ) : (
          <form onSubmit={startTest}>
            <div className="intro">
              <div>
                <h1>Let’s practice<br /><em>English.</em></h1>
                <p>Choose your level and chapters to begin.</p>
              </div>
              <Notebook />
            </div>

            <label className="label" htmlFor="student">Your name</label>
            <input id="student" autoComplete="name" placeholder="Enter your name"
              maxLength={60} value={name} onChange={e => setName(e.target.value)} required />

            <fieldset>
              <legend>Choose your level</legend>
              <div className="levels">
                {levels.map(level => (
                  <button key={level} type="button" disabled={level !== 5 || loading}
                    aria-label={'Level ' + level} aria-pressed={level === 5 && levelChosen}
                    onClick={chooseLevel}>
                    {level}{level !== 5 && <span className="lock" aria-hidden="true" />}
                    {level === 5 && levelChosen && <span aria-hidden="true">✓</span>}
                  </button>
                ))}
              </div>
            </fieldset>

            {loading && <p role="status">Loading chapters…</p>}
            {levelChosen && (
              <fieldset className="chapters">
                <legend>Choose chapters</legend>
                <button type="button" className="select-all" onClick={() =>
                  setSelected(allSelected ? [] : chapters.map(chapter => chapter.id))}>
                  {allSelected ? 'Clear all' : 'Select all'}
                </button>
                {chapters.map(chapter => (
                  <label className="chapter" key={chapter.id}>
                    <input type="checkbox" checked={selected.includes(chapter.id)}
                      onChange={() => toggleChapter(chapter.id)} />
                    <span>Ch. {chapter.id}</span>{chapter.title}
                  </label>
                ))}
              </fieldset>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="actions">
              <small aria-live="polite">{!name.trim() ? 'Enter your name to continue.'
                : !levelChosen ? 'Select level 5 to see chapters.'
                : !selected.length ? 'Choose at least one chapter.'
                : selected.length + (selected.length === 1 ? ' chapter' : ' chapters') + ' · 10 questions'}</small>
              <button type="submit" className="primary" disabled={!ready}>START TEST <span>→</span></button>
            </div>
          </form>
        )}
      </main>
    </div>
  )
}
