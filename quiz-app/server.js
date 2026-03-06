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
    // Relations (10 Questions)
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
    {
        question: "Pointing to a lady, a man said, 'The son of her only brother is the brother of my wife.' How is the lady related to the man?",
        options: ["Mother's sister", "Grandmother", "Sister of father-in-law", "Mother-in-law"],
        answer: "Sister of father-in-law"
    },
    {
        question: "Introducing a boy, a girl said, 'He is the son of the daughter of the father of my uncle.' How is the boy related to the girl?",
        options: ["Brother", "Nephew", "Uncle", "Son-in-law"],
        answer: "Brother"
    },
    {
        question: "Pointing to a photograph, a woman says, 'This man's son's sister is my mother-in-law.' How is the woman's husband related to the man in the photograph?",
        options: ["Grandson", "Son", "Nephew", "Son-in-law"],
        answer: "Grandson"
    },
    {
        question: "A and B are brothers. C and D are sisters. A's son is D's brother. How is B related to C?",
        options: ["Father", "Brother", "Grandfather", "Uncle"],
        answer: "Uncle"
    },
    {
        question: "Pointing towards a person, a man said to a woman, 'His mother is the only daughter of your father.' How is the woman related to that person?",
        options: ["Aunt", "Sister", "Mother", "Wife"],
        answer: "Mother"
    },
    {
        question: "Q's mother is sister of P and daughter of M. S is daughter of P and sister of T. How is M related to T?",
        options: ["Grandmother directly", "Grandfather clearly", "Grandmother or Grandfather", "None of these"],
        answer: "Grandmother or Grandfather"
    },
    {
        question: "Pointing to a gentleman, Deepak said, 'His only brother is the father of my daughter's father.' How is the gentleman related to Deepak?",
        options: ["Grandfather", "Father", "Brother-in-law", "Uncle"],
        answer: "Uncle"
    },
    {
        question: "Pointing to a woman, Abhijit said, 'Her granddaughter is the only daughter of my brother.' How is the woman related to Abhijit?",
        options: ["Sister", "Grandmother", "Mother-in-law", "Mother"],
        answer: "Mother"
    },

    // Cricket (10 Questions)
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
    {
        question: "Who holds the record for the highest individual score in a Test innings?",
        options: ["Matthew Hayden", "Virender Sehwag", "Brian Lara", "Don Bradman"],
        answer: "Brian Lara"
    },
    {
        question: "Which player has taken the most wickets in One Day International (ODI) cricket?",
        options: ["Wasim Akram", "Muttiah Muralitharan", "Glenn McGrath", "Shane Warne"],
        answer: "Muttiah Muralitharan"
    },
    {
        question: "What is the length of a standard cricket pitch in yards?",
        options: ["20 yards", "22 yards", "24 yards", "26 yards"],
        answer: "22 yards"
    },
    {
        question: "In which year did India win its first ICC T20 World Cup?",
        options: ["2007", "2009", "2011", "2012"],
        answer: "2007"
    },
    {
        question: "Who was the first batsman to score a double century in ODI cricket?",
        options: ["Virender Sehwag", "Rohit Sharma", "Chris Gayle", "Sachin Tendulkar"],
        answer: "Sachin Tendulkar"
    },
    {
        question: "What is the maximum number of overs a bowler can bowl in a standard T20 match?",
        options: ["3", "4", "5", "6"],
        answer: "4"
    },
    {
        question: "The 'Ashes' is a Test cricket series played between which two countries?",
        options: ["India and Pakistan", "England and Australia", "South Africa and New Zealand", "West Indies and England"],
        answer: "England and Australia"
    },
    {
        question: "Who is the fastest bowler to reach 100 ODI wickets in terms of matches played?",
        options: ["Mitchell Starc", "Rashid Khan", "Saqlain Mushtaq", "Shaheen Afridi"],
        answer: "Rashid Khan"
    },

    // Mahabharatham (10 Hard Questions)
    { 
        question: "Who narrated the entire epic of Mahabharata to King Janamejaya during the Sarpa Satra?", 
        options: ["Rishi Shaunaka", "Rishi Vaishampayana", "Rishi Vyasa", "Suta Ugrashravas"], 
        answer: "Rishi Vaishampayana" 
    },
    { 
        question: "What was the specific name of the conch shell (Shankha) blown by Yudhishthira at the beginning of the Kurukshetra war?", 
        options: ["Paundra", "Devadatta", "Anantavijaya", "Sughosha"], 
        answer: "Anantavijaya" 
    },
    {
        question: "Which warrior was famously killed by Arjuna on the 14th day of the Kurukshetra war, right as the sun set?",
        options: ["Jayadratha", "Abhimanyu", "Susharma", "Bhagadatta"],
        answer: "Jayadratha"
    },
    {
        question: "What was the real name of Drupada, the king of Panchala?",
        options: ["Yajnasena", "Satyajit", "Shikhandin", "Prishata"],
        answer: "Yajnasena"
    },
    {
        question: "Who was the father of Satyavati (wife of King Shantanu) before she was adopted by a fisherman?",
        options: ["King Uparichara Vasu", "King Pratipa", "King Janamjay", "King Somadatta"],
        answer: "King Uparichara Vasu"
    },
    {
        question: "During their 13th year of exile (Agyatavasa) in the Matsya Kingdom, what fake name did Sahadeva assume?",
        options: ["Kanka", "Vallabha", "Tantipala", "Granthika"],
        answer: "Tantipala"
    },
    {
        question: "Which of the following Pandavas was NOT born directly via a mantra given by Sage Durvasa to Kunti?",
        options: ["Yudhishthira", "Bhima", "Arjuna", "Nakula"],
        answer: "Nakula" // Nakula and Sahadeva were born to Madri using the mantra
    },
    {
        question: "Who was the king of the Sindhu Kingdom and the husband of Dushala (the only Kaurava sister)?",
        options: ["Susharma", "Salya", "Jayadratha", "Kritavarma"],
        answer: "Jayadratha"
    },
    {
        question: "Which powerful Astra did Ashwatthama release at the end of the war, forcing Arjuna to counter it with his own, threatening universal destruction?",
        options: ["Pashupatastra", "Brahmashirsha Astra", "Vaishnavastra", "Narayanastra"],
        answer: "Brahmashirsha Astra"
    },
    {
        question: "Who successfully pinned down the elephant Supratika, allowing Bhima to kill its rider, King Bhagadatta, on the 12th day?",
        options: ["Satyaki", "Dhrishtadyumna", "Arjuna", "Abhimanyu"],
        answer: "Arjuna"
    },

    // GK (10 Questions)
    { 
        question: "What is the capital of Japan?", 
        options: ["Seoul", "Beijing", "Tokyo", "Bangkok"], 
        answer: "Tokyo" 
    },
    { 
        question: "Which planet is known as the Red Planet?", 
        options: ["Venus", "Mars", "Jupiter", "Saturn"], 
        answer: "Mars" 
    },
    {
        question: "Who is known as the 'Father of the Indian Constitution'?",
        options: ["Mahatma Gandhi", "Jawaharlal Nehru", "Dr. B.R. Ambedkar", "Sardar Patel"],
        answer: "Dr. B.R. Ambedkar"
    },
    {
        question: "Which is the longest river in the world?",
        options: ["Amazon", "Yangtze", "Mississippi", "Nile"],
        answer: "Nile"
    },
    {
        question: "What is the chemical symbol for Gold?",
        options: ["Ag", "Au", "Go", "Gd"],
        answer: "Au"
    },
    {
        question: "Who discovered Penicillin?",
        options: ["Marie Curie", "Louis Pasteur", "Alexander Fleming", "Isaac Newton"],
        answer: "Alexander Fleming"
    },
    {
        question: "Which is the largest ocean on Earth?",
        options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
        answer: "Pacific Ocean"
    },
    {
        question: "What is the hardest naturally occurring substance on Earth?",
        options: ["Gold", "Iron", "Diamond", "Platinum"],
        answer: "Diamond"
    },
    {
        question: "In which year did World War II end?",
        options: ["1940", "1943", "1945", "1948"],
        answer: "1945"
    },
    {
        question: "What is the national flower of India?",
        options: ["Rose", "Sunflower", "Marigold", "Lotus"],
        answer: "Lotus"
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
            
            // SHUFFLE QUESTIONS (Fisher-Yates algorithm)
            for (let i = questions.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [questions[i], questions[j]] = [questions[j], questions[i]];
            }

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
            
            // Send first question to all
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
