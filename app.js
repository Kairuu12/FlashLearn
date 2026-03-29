// ── DATA ──
let decks = [
  {
    name: "Japanese N5 Vocab",
    color: "c1",
    cards: [
      { q: "What does 食べる (taberu) mean?", a: "To eat" },
      { q: "How do you say 'water' in Japanese?", a: "水 (mizu)" },
      { q: "What does 大きい (ookii) mean?", a: "Big / Large" },
      { q: "Translate: 私は学生です", a: "I am a student" },
      { q: "What does 電車 (densha) mean?", a: "Train" },
      { q: "How do you say 'thank you' formally?", a: "ありがとうございます" },
      { q: "What does 右 (migi) mean?", a: "Right (direction)" },
      { q: "Translate: 今何時ですか", a: "What time is it now?" },
    ]
  },
  {
    name: "React Hooks",
    color: "c2",
    cards: [
      { q: "What hook do you use to store component state?", a: "useState()" },
      { q: "Which hook runs side effects after render?", a: "useEffect()" },
      { q: "How do you access context in a functional component?", a: "useContext()" },
      { q: "What hook returns a memoized callback?", a: "useCallback()" },
      { q: "Which hook holds a mutable ref object?", a: "useRef()" },
      { q: "What hook memoizes an expensive calculation?", a: "useMemo()" },
      { q: "When does useEffect run if deps array is empty []?", a: "Only once, on mount" },
      { q: "What is the cleanup function in useEffect?", a: "The function returned from useEffect" },
    ]
  },
  {
    name: "Human Anatomy",
    color: "c3",
    cards: [
      { q: "What is the largest organ in the human body?", a: "The skin" },
      { q: "How many bones does an adult human have?", a: "206 bones" },
      { q: "Which chamber of the heart pumps blood to the body?", a: "Left ventricle" },
      { q: "What is the powerhouse of the cell?", a: "Mitochondria" },
      { q: "Which bone protects the brain?", a: "The skull (cranium)" },
      { q: "What does the pancreas produce?", a: "Insulin and digestive enzymes" },
      { q: "How many chambers does the human heart have?", a: "4 chambers" },
      { q: "What is the function of red blood cells?", a: "Transport oxygen via hemoglobin" },
    ]
  },
  {
    name: "Spanish Verbs",
    color: "c4",
    cards: [
      { q: "Conjugate 'hablar' in first person singular present", a: "Hablo (I speak)" },
      { q: "What does 'correr' mean?", a: "To run" },
      { q: "How do you say 'I want' in Spanish?", a: "Quiero (yo quiero)" },
      { q: "What is the infinitive of 'fui'?", a: "Ir (to go)" },
      { q: "Conjugate 'tener' for 'yo' in present tense", a: "Tengo" },
      { q: "What does 'dormir' mean?", a: "To sleep" },
      { q: "How do you say 'I can' in Spanish?", a: "Puedo (yo puedo)" },
      { q: "What is 'saber' vs 'conocer'?", a: "Saber = to know facts; Conocer = to know people/places" },
    ]
  }
];

// ── STATE ──
let currentDeckIndex = 0;
let currentCardIndex = 0;
let isFlipped = false;
let currentQuizIndex = 0;
let quizScore = 0;
let quizAnswered = false;
let managingDeckIndex = -1; // which deck is open in modal
let selectedColor = "c1";

// ── SCREEN ROUTING ──
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if (id === 'progress-screen') buildHeatmap();
  if (id === 'home-screen') renderDeckList();
}

// ── DECK LIST RENDERING ──
function renderDeckList() {
  const list = document.getElementById('deck-list');
  list.innerHTML = '';

  decks.forEach((deck, idx) => {
    const pct = Math.floor(Math.random() * 60 + 30); // placeholder progress
    const card = document.createElement('div');
    card.className = `deck-card ${deck.color}`;

    card.innerHTML = `
      <div class="deck-info" onclick="openFlash('${escHtml(deck.name)}', ${deck.cards.length}, ${idx})" style="flex:1;cursor:pointer">
        <h3>${escHtml(deck.name)}</h3>
        <div class="meta">${deck.cards.length} cards</div>
      </div>
      <div class="deck-actions">
        <div class="deck-progress" onclick="openFlash('${escHtml(deck.name)}', ${deck.cards.length}, ${idx})" style="cursor:pointer">
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
          <span class="pct">${pct}%</span>
        </div>
        <button class="btn-icon" title="Manage cards" onclick="openManageModal(${idx})">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>
          </svg>
        </button>
      </div>
    `;
    list.appendChild(card);
  });
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── FLASH CARDS ──
function openFlash(name, total, deckIdx) {
  currentDeckIndex = deckIdx;
  currentCardIndex = 0;
  isFlipped = false;
  document.getElementById('flash-deck-name').textContent = name;
  renderCard();
  buildPips();
  showScreen('flash-screen');
}

function renderCard() {
  const deck = decks[currentDeckIndex];
  const card = deck.cards[currentCardIndex];
  const total = deck.cards.length;

  document.getElementById('card-q').textContent = card.q;
  document.getElementById('card-a').textContent = card.a;
  document.getElementById('flash-counter').textContent = `Card ${currentCardIndex+1} of ${total}`;

  const fc = document.getElementById('flashcard');
  fc.classList.remove('flipped');
  isFlipped = false;

  document.getElementById('rating-row').classList.remove('visible');
  document.getElementById('flip-hint').style.display = 'flex';
  updatePips();
}

function flipCard() {
  const fc = document.getElementById('flashcard');
  isFlipped = !isFlipped;
  fc.classList.toggle('flipped', isFlipped);
  if (isFlipped) {
    document.getElementById('rating-row').classList.add('visible');
    document.getElementById('flip-hint').style.display = 'none';
  }
}

function rateCard(rating) {
  const deck = decks[currentDeckIndex];
  currentCardIndex++;
  if (currentCardIndex >= deck.cards.length) {
    showScreen('home-screen');
    showToast('🎉 Deck complete!');
    return;
  }
  renderCard();
}

function buildPips() {
  const deck = decks[currentDeckIndex];
  const container = document.getElementById('flash-pips');
  container.innerHTML = '';
  deck.cards.forEach((_, i) => {
    const pip = document.createElement('div');
    pip.className = 'progress-pip';
    pip.id = `pip-${i}`;
    container.appendChild(pip);
  });
  updatePips();
}

function updatePips() {
  const deck = decks[currentDeckIndex];
  deck.cards.forEach((_, i) => {
    const pip = document.getElementById(`pip-${i}`);
    if (!pip) return;
    pip.className = 'progress-pip' + (i < currentCardIndex ? ' done' : i === currentCardIndex ? ' current' : '');
  });
}

// ── QUIZ ──
function buildQuizData() {
  // Build quiz dynamically from all deck cards
  const all = [];
  decks.forEach(deck => {
    deck.cards.forEach(card => {
      all.push({ q: card.q, correctA: card.a, deck: deck.name });
    });
  });

  // Shuffle and take up to 6
  const shuffled = all.sort(() => Math.random() - 0.5).slice(0, 6);

  return shuffled.map(item => {
    // Get 3 wrong answers from other cards
    const others = all
      .filter(c => c.correctA !== item.correctA)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(c => c.correctA);

    const opts = [...others, item.correctA].sort(() => Math.random() - 0.5);
    const ans = opts.indexOf(item.correctA);
    return { q: item.q, opts, ans };
  });
}

let quizData = [];

function startQuiz() {
  quizData = buildQuizData();
  currentQuizIndex = 0;
  quizScore = 0;
  quizAnswered = false;
  renderQuestion();
  showScreen('quiz-screen');
}

function renderQuestion() {
  const q = quizData[currentQuizIndex];
  document.getElementById('q-num').textContent = `Question ${currentQuizIndex+1} of ${quizData.length}`;
  document.getElementById('q-text').textContent = q.q;
  document.getElementById('score-badge').textContent = `${quizScore} / ${currentQuizIndex}`;

  const grid = document.getElementById('answers-grid');
  grid.innerHTML = '';
  const labels = ['A','B','C','D'];

  q.opts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.innerHTML = `<span class="idx">${labels[i]}</span>${escHtml(opt)}`;
    btn.onclick = () => selectAnswer(i);
    grid.appendChild(btn);
  });

  document.getElementById('next-btn').classList.remove('visible');
  quizAnswered = false;
}

function selectAnswer(idx) {
  if (quizAnswered) return;
  quizAnswered = true;

  const q = quizData[currentQuizIndex];
  const btns = document.querySelectorAll('.answer-btn');

  btns.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.ans) btn.classList.add('correct');
    else if (i === idx && idx !== q.ans) btn.classList.add('wrong');
  });

  if (idx === q.ans) quizScore++;

  document.getElementById('score-badge').textContent = `${quizScore} / ${currentQuizIndex+1}`;
  document.getElementById('next-btn').textContent = currentQuizIndex < quizData.length-1 ? 'Next Question →' : 'See Results';
  document.getElementById('next-btn').classList.add('visible');
}

function nextQuestion() {
  currentQuizIndex++;
  if (currentQuizIndex >= quizData.length) {
    showResults();
  } else {
    renderQuestion();
  }
}

function showResults() {
  const pct = Math.round((quizScore / quizData.length) * 100);
  document.getElementById('result-pct').textContent = pct + '%';
  document.getElementById('res-correct').textContent = quizScore;
  document.getElementById('res-wrong').textContent = quizData.length - quizScore;

  const titles = pct >= 80 ? ['Excellent!', 'You really know your stuff.'] :
                 pct >= 60 ? ['Good work!', 'Keep reviewing your weak spots.'] :
                             ['Keep going!', 'More practice will help you improve.'];
  document.getElementById('result-title').textContent = titles[0];
  document.getElementById('result-sub').textContent = titles[1];

  const arc = document.getElementById('result-arc');
  const circumference = 364.4;
  const offset = circumference - (pct / 100) * circumference;
  setTimeout(() => {
    arc.style.transition = 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)';
    arc.style.strokeDashoffset = offset;
  }, 200);

  showScreen('results-screen');
}

// ── HEATMAP ──
function buildHeatmap() {
  const levels = [0,0,1,2,0,3,4,2,1,0,2,3,1,4];
  const container = document.getElementById('heatmap');
  container.innerHTML = '';
  levels.forEach(l => {
    const cell = document.createElement('div');
    cell.className = 'hmap-cell' + (l > 0 ? ` l${l}` : '');
    container.appendChild(cell);
  });
}

// ── MODAL: MANAGE / ADD CARDS / NEW DECK ──
function openNewDeckModal() {
  managingDeckIndex = -1;
  document.getElementById('modal-title').textContent = 'New Deck';
  document.getElementById('deck-name-input').value = '';

  // Reset color picker
  selectedColor = 'c1';
  document.querySelectorAll('.color-swatch').forEach(s => {
    s.classList.toggle('selected', s.dataset.color === selectedColor);
  });

  // Show only "new deck" tab, hide manage tab
  document.getElementById('tab-new-deck').style.display = '';
  document.getElementById('tab-manage').style.display = 'none';
  switchTab('new-deck');
  openModal();
}

function openManageModal(deckIdx) {
  managingDeckIndex = deckIdx;
  const deck = decks[deckIdx];
  document.getElementById('modal-title').textContent = escHtml(deck.name);

  // Show both tabs
  document.getElementById('tab-new-deck').style.display = 'none';
  document.getElementById('tab-manage').style.display = '';
  switchTab('manage');
  renderManageCards();
  openModal();
}

function openModal() {
  document.getElementById('modal-overlay').classList.add('open');
  // Clear add-card form
  document.getElementById('new-q').value = '';
  document.getElementById('new-a').value = '';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.classList.toggle('active', pane.id === `pane-${tab}`);
  });
}

function selectColor(el) {
  selectedColor = el.dataset.color;
  document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
  el.classList.add('selected');
}

function createNewDeck() {
  const nameInput = document.getElementById('deck-name-input');
  const name = nameInput.value.trim();
  if (!name) { nameInput.focus(); return; }

  decks.push({ name, color: selectedColor, cards: [] });
  closeModal();
  renderDeckList();
  showToast(`✨ "${name}" deck created!`);
}

function renderManageCards() {
  const deck = decks[managingDeckIndex];
  const list = document.getElementById('manage-card-list');
  list.innerHTML = '';

  if (deck.cards.length === 0) {
    list.innerHTML = '<div class="empty-state">No cards yet — add your first one below!</div>';
    return;
  }

  deck.cards.forEach((card, i) => {
    const item = document.createElement('div');
    item.className = 'card-item';
    item.innerHTML = `
      <div class="card-item-content">
        <div class="card-item-q">${escHtml(card.q)}</div>
        <div class="card-item-a">${escHtml(card.a)}</div>
      </div>
      <button class="btn-remove" title="Remove card" onclick="removeCard(${i})">×</button>
    `;
    list.appendChild(item);
  });
}

function addCard() {
  const qInput = document.getElementById('new-q');
  const aInput = document.getElementById('new-a');
  const q = qInput.value.trim();
  const a = aInput.value.trim();

  if (!q || !a) {
    if (!q) qInput.focus();
    else aInput.focus();
    return;
  }

  decks[managingDeckIndex].cards.push({ q, a });
  qInput.value = '';
  aInput.value = '';
  qInput.focus();

  renderManageCards();
  renderDeckList();
  showToast('Card added!');
}

function removeCard(cardIdx) {
  decks[managingDeckIndex].cards.splice(cardIdx, 1);
  renderManageCards();
  renderDeckList();
  showToast('Card removed.');
}

function deleteDeck() {
  const name = decks[managingDeckIndex].name;
  if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
  decks.splice(managingDeckIndex, 1);
  closeModal();
  renderDeckList();
  showToast(`"${name}" deleted.`);
}

// ── TOAST ──
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  renderDeckList();

  // Close modal on overlay click
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
  });

  // Tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Color swatches
  document.querySelectorAll('.color-swatch').forEach(s => {
    s.addEventListener('click', () => selectColor(s));
  });

  // Allow Enter in add-card question field to jump to answer
  document.getElementById('new-q').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); document.getElementById('new-a').focus(); }
  });

  // Allow Enter+Shift in answer field to submit
  document.getElementById('new-a').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addCard(); }
  });
});
