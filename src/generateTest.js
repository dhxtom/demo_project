// Copy the list before shuffling so the original book stays in order.
function shuffle(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const item = copy[i]
    copy[i] = copy[j]
    copy[j] = item
  }
  return copy
}

export function createTest(chapters) {
  const questions = []
  for (const type of ['grammar', 'vocabulary']) {
    // Give each selected chapter a turn before picking another question from it.
    const pools = shuffle(chapters).map(chapter => {
      const items = chapter.lessons.flatMap(lesson => lesson[type] ?? [])
      return shuffle(items.map(q => ({ ...q, type, chapter: chapter.title })))
    })
    let count = 0
    while (count < 5 && pools.some(pool => pool.length)) {
      for (const pool of pools) {
        if (!pool.length || count === 5) continue
        const question = pool.pop()
        questions.push({ ...question, options: shuffle(question.options) })
        count++
      }
    }
  }
  return shuffle(questions)
}
