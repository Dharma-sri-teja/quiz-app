const socket = io();

// Views
const loginView = document.getElementById('loginView');
const waitingView = document.getElementById('waitingView');
const questionView = document.getElementById('questionView');
const resultView = document.getElementById('resultView');

// Elements
const nameInput = document.getElementById('nameInput');
const joinBtn = document.getElementById('joinBtn');
const playerNameDisplay = document.getElementById('playerNameDisplay');
const qTitle = document.getElementById('qTitle');
const questionText = document.getElementById('questionText');
const optionsGrid = document.getElementById('optionsGrid');
const feedbackDiv = document.getElementById('feedbackDiv');
const finalScoreText = document.getElementById('finalScoreText');

let myScore = 0;
let hasAnsweredCurrent = false;

// Join Flow
joinBtn.addEventListener('click', () => {
    const n = nameInput.value.trim();
    if (n) {
        socket.emit('joinStudent', n);
        playerNameDisplay.innerText = n;
        loginView.classList.add('hidden');
        waitingView.classList.remove('hidden');
    }
});

nameInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') joinBtn.click();
});

// Gameplay Listeners
socket.on('newQuestion', (data) => {
    waitingView.classList.add('hidden');
    questionView.classList.remove('hidden');
    
    qTitle.innerText = `Question ${data.questionIndex + 1} of ${data.total}`;
    questionText.innerText = data.question;
    
    // Reset feedback and flags
    feedbackDiv.classList.add('hidden');
    hasAnsweredCurrent = false;

    // Render Options
    optionsGrid.innerHTML = '';
    data.options.forEach(opt => {
        let btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.onclick = () => submitAnswer(opt, btn);
        optionsGrid.appendChild(btn);
    });
});

function submitAnswer(ans, btnElement) {
    if (hasAnsweredCurrent) return;
    hasAnsweredCurrent = true;
    
    // Highlight submission
    btnElement.classList.add('option-selected');
    
    // Disable all buttons
    const btns = document.querySelectorAll('.option-btn');
    btns.forEach(b => {
        b.style.pointerEvents = 'none';
        b.style.opacity = '0.7';
    });
    btnElement.style.opacity = '1';

    // Show waiting feedback
    feedbackDiv.innerHTML = 'Answer Submitted!';
    feedbackDiv.className = '';
    feedbackDiv.style.color = '#94a3b8'; // neutral

    // Emit to server
    socket.emit('submitAnswer', ans);
}

socket.on('answerResult', (data) => {
    if (data.isCorrect) {
        feedbackDiv.innerHTML = 'Correct! (+10 pts) ✅';
        feedbackDiv.className = 'result-correct';
        myScore = data.score;
    } else {
        feedbackDiv.innerHTML = `Wrong! ❌ (Correct Answer: ${data.correctAnswer})`;
        feedbackDiv.className = 'result-wrong';
    }
});

socket.on('quizOver', () => {
    questionView.classList.add('hidden');
    resultView.classList.remove('hidden');
    finalScoreText.innerText = myScore;
});
