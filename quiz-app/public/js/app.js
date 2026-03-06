const socket = io();

// ----- DOM Elements -----

// Role View
const roleSelectionView = document.getElementById('roleSelectionView');
const btnRoleHost = document.getElementById('btnRoleHost');
const btnRoleStudent = document.getElementById('btnRoleStudent');

// Host Views
const hostLobbyView = document.getElementById('hostLobbyView');
const hostInGameView = document.getElementById('hostInGameView');
const hostStartBtn = document.getElementById('hostStartBtn');
const hostPlayerCount = document.getElementById('hostPlayerCount');
const hostPlayersList = document.getElementById('hostPlayersList');
const hostQuestionText = document.getElementById('hostQuestionText');
const hostAnsweredCount = document.getElementById('hostAnsweredCount');
const hostTotalCount = document.getElementById('hostTotalCount');
const hostRevealBtn = document.getElementById('hostRevealBtn');
const hostNextBtn = document.getElementById('hostNextBtn');
const hostLiveList = document.getElementById('hostLiveList');

// Student Views
const studentLoginView = document.getElementById('studentLoginView');
const studentWaitingView = document.getElementById('studentWaitingView');
const studentInGameView = document.getElementById('studentInGameView');
const studentNameInput = document.getElementById('studentNameInput');
const studentJoinBtn = document.getElementById('studentJoinBtn');
const studentNameDisplay = document.getElementById('studentNameDisplay');
const studentQTitle = document.getElementById('studentQTitle');
const studentQuestionText = document.getElementById('studentQuestionText');
const studentOptionsGrid = document.getElementById('studentOptionsGrid');
const studentFeedbackDiv = document.getElementById('studentFeedbackDiv');

// Shared Views
const sharedLeaderboardView = document.getElementById('sharedLeaderboardView');
const studentFinalScoreBlock = document.getElementById('studentFinalScoreBlock');
const studentFinalScore = document.getElementById('studentFinalScore');
const leaderboardList = document.getElementById('leaderboardList');

// ----- State -----
let currentRole = null; // 'HOST' or 'STUDENT'
let hostPlayersData = [];
let studentMyScore = 0;
let studentHasAnsweredCurrent = false;


// ==========================================
// ROLE SELECTION
// ==========================================

btnRoleHost.addEventListener('click', () => {
    currentRole = 'HOST';
    roleSelectionView.classList.add('hidden');
    hostLobbyView.classList.remove('hidden');
    socket.emit('joinHost');
});

btnRoleStudent.addEventListener('click', () => {
    currentRole = 'STUDENT';
    roleSelectionView.classList.add('hidden');
    studentLoginView.classList.remove('hidden');
});

// ==========================================
// HOST LOGIC
// ==========================================

hostStartBtn.addEventListener('click', () => {
    if (hostPlayersData.length === 0) {
        alert("Wait for at least 1 student to join!");
        return;
    }
    socket.emit('startQuiz');
});

hostRevealBtn.addEventListener('click', () => {
    socket.emit('revealAnswer');
    hostRevealBtn.disabled = true;
    hostNextBtn.disabled = false;
});

hostNextBtn.addEventListener('click', () => {
    socket.emit('nextQuestion');
    hostNextBtn.disabled = true;
});


// ==========================================
// STUDENT LOGIC
// ==========================================

studentJoinBtn.addEventListener('click', () => {
    const n = studentNameInput.value.trim();
    if (n) {
        socket.emit('joinStudent', n);
        studentNameDisplay.innerText = n;
        studentLoginView.classList.add('hidden');
        studentWaitingView.classList.remove('hidden');
    }
});

studentNameInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') studentJoinBtn.click();
});

function submitAnswer(ans, btnElement) {
    if (studentHasAnsweredCurrent) return;
    studentHasAnsweredCurrent = true;
    
    btnElement.classList.add('option-selected');
    
    // Disable all options
    const btns = document.querySelectorAll('.option-btn');
    btns.forEach(b => {
        b.style.pointerEvents = 'none';
        b.style.opacity = '0.7';
    });
    btnElement.style.opacity = '1';

    // Show waiting feedback
    studentFeedbackDiv.innerHTML = 'Answer Submitted!';
    studentFeedbackDiv.className = '';
    studentFeedbackDiv.style.color = '#94a3b8';

    socket.emit('submitAnswer', ans);
}

// ==========================================
// SOCKET LISTENERS (SHARED & SPECIFIC)
// ==========================================

// Global Question Listener
socket.on('newQuestion', (data) => {
    if (currentRole === 'HOST') {
        hostLobbyView.classList.add('hidden');
        hostInGameView.classList.remove('hidden');
        hostQuestionText.innerText = `Q${data.questionIndex + 1}: ${data.question}`;
        
        hostRevealBtn.disabled = false; // Host can reveal at any time
        hostNextBtn.disabled = true;    // Cannot move to next until revealed
    } 
    else if (currentRole === 'STUDENT') {
        studentWaitingView.classList.add('hidden');
        studentInGameView.classList.remove('hidden');
        
        studentQTitle.innerText = `Question ${data.questionIndex + 1} of ${data.total}`;
        studentQuestionText.innerText = data.question;
        
        studentFeedbackDiv.classList.add('hidden');
        studentHasAnsweredCurrent = false;

        studentOptionsGrid.innerHTML = '';
        data.options.forEach(opt => {
            let btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.innerText = opt;
            btn.onclick = () => submitAnswer(opt, btn);
            studentOptionsGrid.appendChild(btn);
        });
    }
});

// Host Specific Updates
socket.on('playersUpdate', (players) => {
    if (currentRole !== 'HOST') return;
    hostPlayersData = players;
    
    // Update Lobby
    hostPlayerCount.innerText = players.length;
    hostPlayersList.innerHTML = '';
    players.forEach(p => {
        hostPlayersList.innerHTML += `<div class="player-card"><span>${p.name}</span></div>`;
    });

    // Update In-Game
    hostLiveList.innerHTML = '';
    let answeredCount = 0;
    players.forEach(p => {
        let statusClass = p.answeredThisRound ? 'status-answered' : '';
        if (p.answeredThisRound) answeredCount++;
        
        hostLiveList.innerHTML += `
            <div class="player-card">
                <span>${p.name} <br><small>Score: ${p.score}</small></span>
                <div class="player-status ${statusClass}"></div>
            </div>
        `;
    });
    
    hostAnsweredCount.innerText = answeredCount;
    hostTotalCount.innerText = players.length;
});

socket.on('allAnswered', () => {
    // We visually do not need to do anything as the answered count = total count
    // but we can add a visual cue if required.
});

// Student Specific Updates
socket.on('answerResult', (data) => {
    if (currentRole !== 'STUDENT') return;
    if (data.isCorrect) {
        studentFeedbackDiv.innerHTML = 'Correct! (+10 pts) ✅';
        studentFeedbackDiv.className = 'result-correct';
        studentMyScore = data.score;
    } else {
        studentFeedbackDiv.innerHTML = `Wrong! ❌<br><br><span style="color:#f8fafc; font-size:1rem;">(Correct Answer: ${data.correctAnswer})</span>`;
        studentFeedbackDiv.className = 'result-wrong';
    }
});

// Host Specific Reveal Update
socket.on('answerRevealed', (correctAnswer) => {
    if (currentRole === 'HOST') {
        hostQuestionText.innerHTML += `<br><br><span style="color:#10b981;">Correct Answer: ${correctAnswer}</span>`;
    }
});

// Global Game Over Listener
socket.on('quizOver', (leaderboard) => {
    if (currentRole === 'HOST') {
        hostInGameView.classList.add('hidden');
    } else if (currentRole === 'STUDENT') {
        studentInGameView.classList.add('hidden');
        studentFinalScoreBlock.classList.remove('hidden');
        studentFinalScore.innerText = studentMyScore;
    }
    
    sharedLeaderboardView.classList.remove('hidden');

    leaderboardList.innerHTML = '';
    leaderboard.forEach((p, index) => {
        let medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
        leaderboardList.innerHTML += `
            <div class="player-card" style="margin-bottom: 1rem; width: 100%; max-width: 400px; margin-left: auto; margin-right: auto;">
                <span><b style="font-size: 1.5rem">${medal}</b> ${p.name}</span>
                <span style="font-size: 1.2rem; font-weight: bold;">${p.score} pts</span>
            </div>
        `;
    });
});
