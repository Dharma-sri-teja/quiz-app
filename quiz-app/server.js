const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve standard public folder
app.use(express.static(path.join(__dirname, 'public')));

// Questions Data (Relations, Cricket, Mahabharatham, GK)
const questions = [
    // Relations
    {   
        question: "Pointing to a photograph of a boy Suresh said, 'He is the son of the only son of my mother.' How is Suresh related to that boy?", 
        options: ["Brother", "Uncle", "Cousin", "Father"], 
        answer: "Father" 
    },
    { 
        question: "If A is the brother of B; B is the sister of C; and C is the father of D, how D is related to A?", 
        options: ["Brother", "Sister", "Nephew", "Cannot be determined"], 
        answer: "Cannot be determined" 
    },
    // Cricket
    { 
        question: "Who won the first ever Cricket World Cup in 1975?", 
        options: ["Australia", "England", "West Indies", "India"], 
        answer: "West Indies" 
    },
    { 
        question: "How many ways can a batsman be given out in cricket rules?", 
        options: ["8", "10", "11", "9"], 
        answer: "10" 
    },
    // Mahabharatham
    { 
        question: "Who wrote the Mahabharata?", 
        options: ["Valmiki", "Ved Vyas", "Tulsidas", "Kalidasa"], 
        answer: "Ved Vyas" 
    },
    { 
        question: "What was the real name of Bhishma?", 
        options: ["Devavrata", "Shantanu", "Chitrangada", "Vichitravirya"], 
        answer: "Devavrata" 
    },
    // GK
    { 
        question: "What is the capital of Japan?", 
        options: ["Seoul", "Beijing", "Tokyo", "Bangkok"], 
        answer: "Tokyo" 
    },
    { 
        question: "Which planet is known as the Red Planet?", 
        options: ["Venus", "Mars", "Jupiter", "Saturn"], 
        answer: "Mars" 
    }
];

let gameState = {
    hostId: null,
    started: false,
    currentQuestionIndex: -1,
    scores: {},
    players: {} // format: socket.id: { id, name, score: 0, answeredThisRound: false, isCorrectThisRound: false }
};

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Host joins
    socket.on('joinHost', () => {
        gameState.hostId = socket.id;
        console.log('Host connected');
        socket.emit('playersUpdate', Object.values(gameState.players));
    });

    // Student joins
    socket.on('joinStudent', (name) => {
        if (!name || name.trim() === '') return;
        gameState.players[socket.id] = { 
            id: socket.id, 
            name: name, 
            score: 0, 
            answeredThisRound: false,
            isCorrectThisRound: false 
        };
        socket.emit('joined', { name });
        // Update host with new player
        if (gameState.hostId) {
            io.to(gameState.hostId).emit('playersUpdate', Object.values(gameState.players));
        }
    });

    // Host starts quiz
    socket.on('startQuiz', () => {
        if (socket.id === gameState.hostId) {
            gameState.started = true;
            gameState.currentQuestionIndex = 0;
            
            // reset all players scores
            for(let key in gameState.players) {
                gameState.players[key].score = 0;
            }

            // reset round state for all players
            for(let key in gameState.players) {
                gameState.players[key].answeredThisRound = false;
                gameState.players[key].isCorrectThisRound = false;
            }
            
            // Send question to all
            const q = questions[gameState.currentQuestionIndex];
            io.emit('newQuestion', {
                questionIndex: gameState.currentQuestionIndex,
                question: q.question,
                options: q.options,
                total: questions.length
            });
            io.to(gameState.hostId).emit('playersUpdate', Object.values(gameState.players));
        }
    });

    // Host next question
    socket.on('nextQuestion', () => {
         if (socket.id === gameState.hostId) {
             gameState.currentQuestionIndex++;
             
             // reset round state for all players
            for(let key in gameState.players) {
                gameState.players[key].answeredThisRound = false;
                gameState.players[key].isCorrectThisRound = false;
            }

             if (gameState.currentQuestionIndex < questions.length) {
                 const q = questions[gameState.currentQuestionIndex];
                 io.emit('newQuestion', {
                     questionIndex: gameState.currentQuestionIndex,
                     question: q.question,
                     options: q.options,
                     total: questions.length
                 });
                 io.to(gameState.hostId).emit('playersUpdate', Object.values(gameState.players));
             } else {
                 // Quiz over
                 const finalLeaderboard = Object.values(gameState.players).sort((a,b)=>b.score - a.score);
                 io.emit('quizOver', finalLeaderboard);
                 gameState.started = false;
             }
         }
    });

    // Student Submits Answer
    socket.on('submitAnswer', (answer) => {
        if (!gameState.started || !gameState.players[socket.id]) return;
        
        let player = gameState.players[socket.id];
        if (player.answeredThisRound) return; // already answered
        
        player.answeredThisRound = true;

        const q = questions[gameState.currentQuestionIndex];
        const isCorrect = (answer === q.answer);
        player.isCorrectThisRound = isCorrect;
        
        if (isCorrect) {
            player.score += 10;
        }

        socket.emit('answerResult', { isCorrect: isCorrect, correctAnswer: q.answer, score: player.score });
        
        // Notify host
        if (gameState.hostId) {
            io.to(gameState.hostId).emit('playersUpdate', Object.values(gameState.players));
            
            // Check if all players have answered
            let allAnswered = true;
            for(let key in gameState.players) {
                if(!gameState.players[key].answeredThisRound) {
                    allAnswered = false;
                    break;
                }
            }
            if (allAnswered) {
                io.to(gameState.hostId).emit('allAnswered');
            }
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        if (socket.id === gameState.hostId) {
            gameState.hostId = null;
        } else if (gameState.players[socket.id]) {
            delete gameState.players[socket.id];
            if (gameState.hostId) {
                io.to(gameState.hostId).emit('playersUpdate', Object.values(gameState.players));
            }
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
