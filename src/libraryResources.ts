export type ResourceType = 'Courses' | 'Docs' | 'YouTube' | 'Papers'
type CoursePlatform = 'freeCodeCamp' | 'Kaggle Learn' | 'Simplilearn' | 'MIT OpenCourseWare' | 'Hugging Face' | 'Coursera'
type Course = { type: 'Courses'; platform: CoursePlatform; price: 'FREE' | 'AUDIT' }
type Reference = { type: Exclude<ResourceType, 'Courses'>; platform: string; price?: never }
export type LibraryResource = (Course | Reference) & { title: string; text: string; link: string }
type Collection = { topic: RegExp; items: LibraryResource[] }

const catalog: Collection[] = [
  { topic: /\b(?:tokeni[sz](?:ers?|ation|ing)|byte.pair encoding|bpe)\b/i, items: [
    { type: 'Courses', platform: 'Hugging Face', price: 'FREE', title: 'Hugging Face LLM Course: Tokenizers', text: 'Learn how subword vocabularies work and train a tokenizer from a corpus.', link: 'https://huggingface.co/learn/llm-course/chapter6/1' },
    { type: 'Docs', platform: 'Hugging Face', title: 'Tokenizer components', text: 'Follow the pipeline from normalization and pre-tokenization to encoding and decoding.', link: 'https://huggingface.co/docs/tokenizers/components' },
  ] },
  { topic: /\b(?:self[ -]attention|attention (?:mechanisms?|heads?|layers?|in (?:transformers|llms))|multi[ -]head attention)\b/i, items: [
    { type: 'Courses', platform: 'Hugging Face', price: 'FREE', title: 'Hugging Face LLM Course: How Transformers work', text: 'Study the Transformer model family and the role of attention in processing tokens.', link: 'https://huggingface.co/learn/llm-course/chapter1/4' },
    { type: 'YouTube', platform: '3Blue1Brown', title: 'Attention in transformers, visually explained', text: 'See how queries, keys, and values let tokens incorporate context from other tokens.', link: 'https://www.youtube.com/watch?v=eMlx5fFNoYc' },
    { type: 'Papers', platform: 'arXiv', title: 'Attention Is All You Need', text: 'Read the original Transformer paper’s formulation of scaled dot-product and multi-head attention.', link: 'https://arxiv.org/abs/1706.03762' },
  ] },
  { topic: /\b(?:large[ -]language[ -]models?|llms?|transformer architecture|transformer models?|hugging face transformers)\b/i, items: [
    { type: 'Courses', platform: 'Hugging Face', price: 'FREE', title: 'Hugging Face LLM Course', text: 'Learn how Transformer models process text, then work with tokenizers, inference, and fine-tuning.', link: 'https://huggingface.co/learn/llm-course/chapter1/1' },
    { type: 'Docs', platform: 'Hugging Face', title: 'Text generation with Transformers', text: 'Practical documentation on generating tokens and selecting decoding strategies for language models.', link: 'https://huggingface.co/docs/transformers/main/en/generation_strategies' },
    { type: 'Docs', platform: 'Jay Alammar', title: 'The Illustrated Transformer', text: 'A visual breakdown of embeddings, attention layers, and encoder–decoder architecture.', link: 'https://jalammar.github.io/illustrated-transformer/' },
    { type: 'YouTube', platform: '3Blue1Brown', title: 'Transformers, the tech behind LLMs', text: 'Follow the architecture from input tokens and embeddings to next-token prediction.', link: 'https://www.youtube.com/watch?v=wjZofJX0v4M' },
    { type: 'Papers', platform: 'arXiv', title: 'Attention Is All You Need', text: 'Read the original architecture behind modern Transformer-based language models.', link: 'https://arxiv.org/abs/1706.03762' },
  ] },
  { topic: /\b(?:intro(?:duction)? to machine learning|machine learning(?: fundamentals| basics)?|supervised learning|model validation)\b/i, items: [
    { type: 'Courses', platform: 'Kaggle Learn', price: 'FREE', title: 'Intro to Machine Learning', text: 'Build a model, measure validation error, and explore underfitting and overfitting in notebooks.', link: 'https://www.kaggle.com/learn/intro-to-machine-learning' },
    { type: 'Courses', platform: 'MIT OpenCourseWare', price: 'FREE', title: 'Introduction to Machine Learning', text: 'Study supervised learning through lectures, notes, and problem sets from MIT’s 6.036 course.', link: 'https://ocw.mit.edu/courses/6-036-introduction-to-machine-learning-fall-2020/' },
    { type: 'Docs', platform: 'scikit-learn', title: 'Supervised learning user guide', text: 'Compare supervised learning methods and find worked examples for each estimator.', link: 'https://scikit-learn.org/stable/supervised_learning.html' },
  ] },
  { topic: /\b(?:python|python programming)\b/i, items: [
    { type: 'Courses', platform: 'Kaggle Learn', price: 'FREE', title: 'Python', text: 'Practice Python functions, collections, loops, and libraries in short notebook exercises.', link: 'https://www.kaggle.com/learn/python' },
    { type: 'Courses', platform: 'Simplilearn', price: 'FREE', title: 'Python for Beginners', text: 'A beginner course on Python syntax, data types, control flow, and functions.', link: 'https://www.simplilearn.com/learn-python-basics-free-course-skillup' },
    { type: 'Courses', platform: 'MIT OpenCourseWare', price: 'FREE', title: 'Introduction to Computer Science and Programming in Python', text: 'Learn Python programming through lecture videos, exercises, and problem sets.', link: 'https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/' },
    { type: 'Docs', platform: 'Python Software Foundation', title: 'The Python Tutorial', text: 'The official guide to Python syntax, control flow, data structures, and modules.', link: 'https://docs.python.org/3/tutorial/' },
  ] },
  { topic: /\b(?:javascript|ecmascript)\b/i, items: [
    { type: 'Courses', platform: 'freeCodeCamp', price: 'FREE', title: 'JavaScript Algorithms and Data Structures', text: 'Practice JavaScript fundamentals and build projects in the browser.', link: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/' },
    { type: 'Docs', platform: 'MDN', title: 'JavaScript Guide', text: 'Read about JavaScript objects, functions, promises, and language syntax.', link: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' },
  ] },
  { topic: /\b(?:html|css|responsive web design|responsive layouts?)\b/i, items: [
    { type: 'Courses', platform: 'freeCodeCamp', price: 'FREE', title: 'Responsive Web Design', text: 'Build responsive pages with HTML, CSS, Flexbox, and Grid.', link: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/' },
    { type: 'Docs', platform: 'MDN', title: 'Core learning modules: Structuring and styling the web', text: 'Reference guides and exercises for semantic HTML, CSS, and page layout.', link: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core' },
  ] },
  { topic: /\b(?:react(?:\.?js)?|react hooks|jsx)\b(?!\s+native\b)/i, items: [
    { type: 'Docs', platform: 'React', title: 'React Quick Start', text: 'Build React components and learn the basics of JSX, events, and state.', link: 'https://react.dev/learn' },
  ] },
  { topic: /\b(?:sql|structured query language|sql joins)\b/i, items: [
    { type: 'Courses', platform: 'Kaggle Learn', price: 'FREE', title: 'Intro to SQL', text: 'Use SQL to select, filter, aggregate, and join datasets in BigQuery.', link: 'https://www.kaggle.com/learn/intro-to-sql' },
    { type: 'Docs', platform: 'PostgreSQL', title: 'The SQL Language', text: 'Reference for SQL queries, functions, tables, and data manipulation.', link: 'https://www.postgresql.org/docs/current/sql.html' },
  ] },
  { topic: /\blinear algebra\b/i, items: [
    { type: 'Courses', platform: 'MIT OpenCourseWare', price: 'FREE', title: 'Linear Algebra', text: 'Study vector spaces, matrix decompositions, eigenvalues, and eigenvectors with lectures and exercises.', link: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/' },
    { type: 'YouTube', platform: '3Blue1Brown', title: 'Essence of linear algebra', text: 'Visual lessons on vectors, spans, matrices, and linear transformations.', link: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab' },
  ] },
]

const generic = new Set(['study', 'research', 'build', 'interview', 'how to research', 'master the fundamentals', 'build a literature review', 'ship a project prototype', 'prepare for a role interview', 'core concepts', 'worked examples', 'active recall', 'research question', 'evidence quality', 'limitations', 'scope', 'implementation', 'validation', 'role requirements', 'examples', 'follow-up questions'])
const normalize = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase().replace(/[?.!]+$/, '')
const concrete = (value: string) => !!value.trim() && !generic.has(normalize(value))

export function libraryQuery(activeTopic: string, goal: string) {
  const userGoal = concrete(goal) ? goal.trim() : ''
  const topic = concrete(activeTopic) ? activeTopic.trim() : userGoal
  const active = normalize(topic)
  const intent = normalize(userGoal)
  const query = !userGoal || active.includes(intent) ? topic : intent.includes(active) ? userGoal : `${topic} — ${userGoal}`
  return { topic, query, goal: userGoal }
}

export function findLibraryResources(topic: string, goal: string, preferPapers: boolean) {
  if (!topic) return []
  const aiContext = /\b(?:llms?|language models?|machine learning|deep learning|generative ai|transformer models?)\b/i.test(goal)
  const matchTopic = aiContext && /^attention$/i.test(topic) ? 'attention in transformers'
    : aiContext && /^transformers?$/i.test(topic) ? 'transformer architecture' : topic
  const matches = catalog.filter(group => group.topic.test(matchTopic))
  // The active topic admits a match; the goal only ranks those matches.
  const ranked = matches.sort((a, b) => Number(b.topic.test(goal)) - Number(a.topic.test(goal)))
  const resources = [...new Map(ranked.flatMap(group => group.items).map(item => [item.link, item])).values()]
  return preferPapers ? resources.sort((a, b) => Number(b.type === 'Papers') - Number(a.type === 'Papers')) : resources
}

export function librarySearchLinks(query: string, includePapers: boolean) {
  if (!query) return []
  const google = (target: string) => `https://www.google.com/search?q=${encodeURIComponent(`${query} ${target}`)}`
  return [
    { label: 'Search YouTube', link: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}` },
    { label: 'Search freeCodeCamp', link: google('site:freecodecamp.org') },
    { label: 'Search Kaggle Learn', link: google('site:kaggle.com/learn') },
    { label: 'Search Docs', link: google('documentation') },
    ...(includePapers ? [{ label: 'Search Papers', link: `https://scholar.google.com/scholar?q=${encodeURIComponent(query)}` }] : []),
  ]
}
