// Data loaded from js/data/quizzes.js — global QUIZ_DATA

class Quiz {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.questions = QUIZ_DATA[containerId];
    if (!this.questions) return;

    this.score = 0;
    this.answered = 0;
    this.total = this.questions.length;

    this.render();
  }

  render() {
    const { container, questions } = this;

    container.innerHTML = '<h2>📝 Quiz de repaso</h2>';

    questions.forEach((q, i) => {
      const qDiv = document.createElement('div');
      qDiv.className = 'quiz-question';

      const optionsHtml = q.o
        .map((opt, j) =>
          `<label><input type="radio" name="q${i}" value="${j}"> ${opt}</label>`
        )
        .join('');

      qDiv.innerHTML = `
        <div class="q-text">${i + 1}. ${q.q}</div>
        <div class="options">${optionsHtml}</div>
        <div class="feedback" aria-live="polite"></div>
      `;

      container.appendChild(qDiv);

      qDiv.querySelectorAll('input[type="radio"]').forEach((radio) => {
        radio.addEventListener('change', () => {
          this.checkAnswer(qDiv, parseInt(radio.value), q);
        });
      });
    });

    this.addResultButton();
  }

  checkAnswer(qDiv, selected, q) {
    const feedback = qDiv.querySelector('.feedback');

    // Freeze first answer — switching does not re-count
    if (qDiv.dataset.answered) {
      qDiv.classList.remove('correct', 'incorrect');
      if (selected === q.c) {
        qDiv.classList.add('correct');
        feedback.textContent = `✓ Correcto: ${q.f}`;
      } else {
        qDiv.classList.add('incorrect');
        feedback.textContent = `✗ Incorrecto: ${q.f}`;
      }
      return;
    }

    qDiv.dataset.answered = 'true';
    this.answered++;
    if (selected === q.c) this.score++;

    if (selected === q.c) {
      qDiv.classList.add('correct');
      feedback.textContent = `✓ Correcto: ${q.f}`;
    } else {
      qDiv.classList.add('incorrect');
      feedback.textContent = `✗ Incorrecto: ${q.f}`;
    }
  }

  addResultButton() {
    const btn = document.createElement('button');
    btn.className = 'quiz-btn';
    btn.textContent = 'Ver resultado';
    btn.addEventListener('click', () => this.showResult());
    this.container.appendChild(btn);
  }

  showResult() {
    const existing = this.container.querySelector('.quiz-score');
    if (existing) return;

    const scoreEl = document.createElement('div');
    scoreEl.className = 'quiz-score';
    const pct = Math.round((this.score / this.total) * 100);
    const msg =
      this.score === this.total
        ? '¡Excelente! Dominas el tema.'
        : this.score >= this.total * 0.7
          ? '¡Bien! Repasa los temas que fallaste.'
          : 'Necesitas repasar. ¡Vuelve a intentarlo!';

    scoreEl.innerHTML = `
      <div class="score-num">${this.score}/${this.total}</div>
      <div class="score-text">${msg} (${pct}%)</div>
    `;
    scoreEl.style.display = 'block'; // .quiz-score has display:none by default
    this.container.appendChild(scoreEl);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  ['quiz-container-1', 'quiz-container-2', 'quiz-container-3', 'quiz-container-4'].forEach(
    (id) => {
      if (document.getElementById(id)) new Quiz(id);
    }
  );
});
