const topics = [
  'Cebir',
  'Hesaplamalar',
  'Kesirler',
  'Geometri',
  'Çarpım Tablosu',
  'Toplama-Çıkarma',
  'Fonksiyonlar'
];

const games = ['Araba Yarışı', 'Mario', 'Yılan Oyunu', 'Ateş ve Su (2 Kişilik)'];

const questionsByTopic = {
  Cebir: [
    'x + 5 = 12 denklemini çöz.',
    '2x = 18 ise x kaçtır?',
    '3x - 4 = 11 denklemini çöz. (Süreli Son Soru)'
  ],
  Hesaplamalar: [
    '48 + 27 işleminin sonucu nedir?',
    '90 - 36 işlemini yap.',
    '12 × 8 işlemini çöz. (Süreli Son Soru)'
  ],
  Kesirler: [
    '1/2 + 1/4 toplamı kaçtır?',
    '3/5 kesrini ondalık gösterime çevir.',
    '7/8 - 1/4 işlemini çöz. (Süreli Son Soru)'
  ],
  Geometri: [
    'Bir üçgenin iç açılar toplamı kaç derecedir?',
    'Kenarları 4 ve 7 olan dikdörtgenin alanı?',
    'Yarıçapı 3 olan dairenin çevresini π ile ifade et. (Süreli Son Soru)'
  ],
  'Çarpım Tablosu': [
    '7 × 6 kaçtır?',
    '9 × 4 kaçtır?',
    '8 × 8 kaçtır? (Süreli Son Soru)'
  ],
  'Toplama-Çıkarma': [
    '145 + 89 kaçtır?',
    '230 - 117 kaçtır?',
    '999 - 475 kaçtır? (Süreli Son Soru)'
  ],
  Fonksiyonlar: [
    'f(x)=2x+1 ise f(3) kaçtır?',
    'f(x)=x² fonksiyonunda f(5) nedir?',
    'f(x)=x-4 için f(10) kaçtır? (Süreli Son Soru)'
  ]
};

const state = {
  topic: null,
  game: null,
  stage: 1,
  qIndex: 0,
  lives: 3,
  coins: 100,
  timer: null,
  secondsLeft: 0
};

const topicsEl = document.getElementById('topics');
const gamesEl = document.getElementById('games');
const selectedTopicEl = document.getElementById('selected-topic');
const livesEl = document.getElementById('lives');
const stageEl = document.getElementById('stage');
const timerEl = document.getElementById('timer');
const coinsEl = document.getElementById('coins');
const questionBox = document.getElementById('question-box');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');
const storeMsg = document.getElementById('store-msg');

function drawButtons(container, items, onClick) {
  container.innerHTML = '';
  items.forEach((item) => {
    const btn = document.createElement('button');
    btn.textContent = item;
    btn.addEventListener('click', () => onClick(item));
    container.appendChild(btn);
  });
}

function updateStatus() {
  livesEl.textContent = `Can: ${'❤️'.repeat(state.lives) || '🖤'}`;
  stageEl.textContent = `Aşama: ${state.stage}`;
  timerEl.textContent = state.secondsLeft > 0 ? `Süre: ${state.secondsLeft}s` : 'Süre: -';
  coinsEl.textContent = `Jeton: ${state.coins}`;
}

function startTimer(seconds) {
  clearInterval(state.timer);
  state.secondsLeft = seconds;
  updateStatus();

  state.timer = setInterval(() => {
    state.secondsLeft -= 1;
    updateStatus();
    if (state.secondsLeft <= 0) {
      clearInterval(state.timer);
      state.lives = Math.max(0, state.lives - 1);
      questionBox.innerHTML = '<p class="warn">Süre doldu! 1 can kaybettin.</p>';
      updateStatus();
      nextBtn.disabled = false;
    }
  }, 1000);
}

function renderQuestion() {
  if (!state.topic || !state.game) {
    questionBox.innerHTML = '<p>Lütfen önce konu ve oyun seç.</p>';
    nextBtn.disabled = true;
    return;
  }

  if (state.lives === 0) {
    questionBox.innerHTML = '<p class="warn">Canların bitti. Baştan başlat.</p>';
    nextBtn.disabled = true;
    clearInterval(state.timer);
    return;
  }

  const topicQuestions = questionsByTopic[state.topic];
  if (state.qIndex >= topicQuestions.length) {
    questionBox.innerHTML = `<p class="ok">Bölüm tamamlandı! ${state.game} içinde yeni aşamaya geçtin.</p>`;
    state.stage += 1;
    state.qIndex = 0;
    state.coins += 25;
    updateStatus();
    return;
  }

  const text = topicQuestions[state.qIndex];
  questionBox.innerHTML = `
    <p><strong>${state.topic} - ${state.game}</strong></p>
    <p>${state.qIndex + 1}. soru: ${text}</p>
    <input id="answer" placeholder="Cevabını yaz" />
    <button id="submit-answer">Cevabı Gönder</button>
  `;

  if (state.qIndex === 2) {
    startTimer(15);
  } else {
    clearInterval(state.timer);
    state.secondsLeft = 0;
    updateStatus();
  }

  document.getElementById('submit-answer').addEventListener('click', () => {
    const value = document.getElementById('answer').value.trim();
    if (!value) {
      questionBox.innerHTML += '<p class="warn">Boş cevap gönderemezsin.</p>';
      return;
    }

    if (Math.random() < 0.35) {
      state.lives = Math.max(0, state.lives - 1);
      questionBox.innerHTML += '<p class="warn">Yanlış cevap! 1 can gitti.</p>';
    } else {
      questionBox.innerHTML += '<p class="ok">Doğru kabul edildi, devam et!</p>';
      state.coins += 10;
    }

    clearInterval(state.timer);
    state.secondsLeft = 0;
    updateStatus();
    nextBtn.disabled = false;
  });

  nextBtn.disabled = true;
}

function resetFlow() {
  clearInterval(state.timer);
  state.topic = null;
  state.game = null;
  state.stage = 1;
  state.qIndex = 0;
  state.lives = 3;
  state.coins = 100;
  state.secondsLeft = 0;
  selectedTopicEl.textContent = 'Önce bir konu seçin.';
  updateStatus();
  renderQuestion();
}

drawButtons(topicsEl, topics, (topic) => {
  state.topic = topic;
  selectedTopicEl.textContent = `Seçilen konu: ${topic}`;
  state.qIndex = 0;
  renderQuestion();
});

drawButtons(gamesEl, games, (game) => {
  state.game = game;
  state.qIndex = 0;
  renderQuestion();
});

document.querySelectorAll('#store-panel button').forEach((btn) => {
  btn.addEventListener('click', () => {
    const cost = Number(btn.dataset.cost);
    const item = btn.dataset.item;
    if (state.coins < cost) {
      storeMsg.textContent = `Yetersiz jeton: ${item} alınamadı.`;
      return;
    }
    state.coins -= cost;
    if (item === '+1 Can') state.lives += 1;
    if (item === 'Ek Süre') state.secondsLeft += 5;
    storeMsg.textContent = `${item} satın alındı!`;
    updateStatus();
  });
});

document.getElementById('ask-ai').addEventListener('click', () => {
  const text = document.getElementById('question-input').value.trim();
  const hasPhoto = document.getElementById('photo-input').files.length > 0;
  const output = document.getElementById('assistant-output');

  if (!text && !hasPhoto) {
    output.textContent = 'Lütfen soru yazın veya bir fotoğraf yükleyin.';
    return;
  }

  output.textContent = 'Öğretmen: Sorunu analiz ettim. Adım adım çözüm için önce verilenleri yaz, sonra işlemleri sırala.';
});

nextBtn.addEventListener('click', () => {
  state.qIndex += 1;
  renderQuestion();
});

restartBtn.addEventListener('click', resetFlow);

updateStatus();
renderQuestion();
