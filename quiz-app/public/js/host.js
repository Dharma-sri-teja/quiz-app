const socket = io();

// Views
const preGameView = document.getElementById('preGameView');
const inGameView = document.getElementById('inGameView');
const leaderboardView = document.getElementById('leaderboardView');

// Elements
const startBtn = document.getElementById('startBtn');
const nextBtn = document.getElementById('nextBtn');
const playersList = document.getElementById('playersList');
const livePlayersList = document.getElementById('livePlayersList');
const leaderboardList = document.getElementById('leaderboardList');
const playerCountSpan = document.getElementById('playerCount');
const questionText = document.getElementById('questionText');
const answeredCountSpan = document.getElementById('answeredCount');
const totalPlayersCountSpan = document.getElementById('totalPlayersCount');

let playersData = [];

// Join as Host
socket.emit('joinHost');

// Start Quiz
startBtn.addEventListener('click', () => {
    if (playersData.length === 0) {
        alert("Wait for at least 1 student to join!");
        return;
    }
    socket.emit('startQuiz');
});

// Next Question
nextBtn.addEventListener('click', () => {
    socket.emit('nextQuestion');
    nextBtn.disabled = true;
});

// Listeners
socket.on('playersUpdate', (players) => {
    playersData = players;
    
    // Update Pre-game
    playerCountSpan.innerText = players.length;
    playersList.innerHTML = '';
    
    players.forEach(p => {
        playersList.innerHTML += `
            <div class="player-card">
                <span>${p.name}</span>
            </div>
        `;
    });

    // Update In-game list
    livePlayersList.innerHTML = '';
    let answeredCount = 0;
    players.forEach(p => {
        let statusClass = p.answeredThisRound ? 'status-answered' : '';
        if (p.answeredThisRound) answeredCount++;
        
        livePlayersList.innerHTML += `
            <div class="player-card">
                <span>${p.name} <br><small>Score: ${p.score}</small></span>
                <div class="player-status ${statusClass}"></div>
            </div>
        `;
    });
    
    answeredCountSpan.innerText = answeredCount;
    totalPlayersCountSpan.innerText = players.length;
});

socket.on('newQuestion', (data) => {
    preGameView.classList.add('hidden');
    inGameView.classList.remove('hidden');
    
    questionText.innerText = `Q${data.questionIndex + 1}: ${data.question}`;
    nextBtn.disabled = true;
});

socket.on('allAnswered', () => {
    nextBtn.disabled = false;
});

socket.on('quizOver', (leaderboard) => {
    inGameView.classList.add('hidden');
    leaderboardView.classList.remove('hidden');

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
