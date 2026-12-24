import { useState } from 'react'

function Picture({ question }) {
  const [missing, setMissing] = useState(false)
  const src = import.meta.env.BASE_URL + question.image.replace(/^\/+/, '')
  if (missing) return <p role="alert">Image unavailable. See page {question.bookPage} in your book.</p>
  return <a href={src} target="_blank" rel="noreferrer">
    <img src={src} onError={() => setMissing(true)} alt="Question illustration. Open full size." />
  </a>
}

export default function Practice({ name, questions, onBack }) {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState(null)
  const [score, setScore] = useState(0)
  const q = questions[index]

  if (!q) return (
    <div className="results">
      <h1>Test complete, {name}!</h1>
      <p>You answered {score} of {questions.length} questions correctly.</p>
      <button className="primary" onClick={onBack}>Back to chapters</button>
    </div>
  )

  function next() {
    if (choice === q.answer) setScore(score + 1)
    setChoice(null)
    setIndex(index + 1)
    window.scrollTo(0, 0)
  }

  return (
    <section className="practice">
      <div className="row">
        <button className="link" onClick={onBack}>← Back to setup</button>
        <strong>{index + 1} / {questions.length}</strong>
      </div>
      <progress value={index + 1} max={questions.length} />
      <p>{q.chapter} · {q.type}</p>
      <h2>{q.prompt}</h2>
      {q.image && <Picture key={index} question={q} />}
      {q.options.map((option, i) => (
        <button key={index + '-' + option} className={'option ' + (choice === null ? ''
          : option === q.answer ? 'correct' : option === choice ? 'wrong' : '')}
          disabled={choice !== null} onClick={() => setChoice(option)}>
          <strong>{'ABCD'[i]}</strong>{option}
        </button>
      ))}
      {choice !== null && (
        <div className="feedback" role="status">
          <strong>{choice === q.answer ? 'Correct!' : 'Correct answer: ' + q.answer}</strong>
          <p>{q.explanation}</p>
          <small>Review page {q.bookPage}</small>
          <button className="primary" onClick={next}>
            {index + 1 === questions.length ? 'See results' : 'Next question'} →
          </button>
        </div>
      )}
    </section>
  )
}
