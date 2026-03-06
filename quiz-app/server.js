const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve standard public folder
app.use(express.static(path.join(__dirname, 'public')));

// Questions Data (Mahabharath, GK, Relations, Capitals, Cricket)
const questions = [
    // Mahabharatham (15 Medium to Hard)
    { question: "Who narrated the entire epic of Mahabharata to King Janamejaya during the Sarpa Satra?", options: ["Rishi Shaunaka", "Rishi Vaishampayana", "Rishi Vyasa", "Suta Ugrashravas"], answer: "Rishi Vaishampayana" },
    { question: "What was the specific name of the conch shell (Shankha) blown by Yudhishthira at the beginning of the Kurukshetra war?", options: ["Paundra", "Devadatta", "Anantavijaya", "Sughosha"], answer: "Anantavijaya" },
    { question: "Which warrior was famously killed by Arjuna on the 14th day of the Kurukshetra war, right as the sun set?", options: ["Jayadratha", "Abhimanyu", "Susharma", "Bhagadatta"], answer: "Jayadratha" },
    { question: "What was the real name of Drupada, the king of Panchala?", options: ["Yajnasena", "Satyajit", "Shikhandin", "Prishata"], answer: "Yajnasena" },
    { question: "Who was the father of Satyavati (wife of King Shantanu) before she was adopted by a fisherman?", options: ["King Uparichara Vasu", "King Pratipa", "King Janamjay", "King Somadatta"], answer: "King Uparichara Vasu" },
    { question: "During their 13th year of exile (Agyatavasa) in the Matsya Kingdom, what fake name did Sahadeva assume?", options: ["Kanka", "Vallabha", "Tantipala", "Granthika"], answer: "Tantipala" },
    { question: "Which of the following Pandavas was NOT born directly via a mantra given by Sage Durvasa to Kunti?", options: ["Yudhishthira", "Bhima", "Arjuna", "Nakula"], answer: "Nakula" },
    { question: "Who was the king of the Sindhu Kingdom and the husband of Dushala (the only Kaurava sister)?", options: ["Susharma", "Salya", "Jayadratha", "Kritavarma"], answer: "Jayadratha" },
    { question: "Which powerful Astra did Ashwatthama release at the end of the war, leaving Arjuna to counter it with his own, threatening universal destruction?", options: ["Pashupatastra", "Brahmashirsha Astra", "Vaishnavastra", "Narayanastra"], answer: "Brahmashirsha Astra" },
    { question: "Who successfully pinned down the elephant Supratika, allowing Bhima to kill its rider, King Bhagadatta, on the 12th day?", options: ["Satyaki", "Dhrishtadyumna", "Arjuna", "Abhimanyu"], answer: "Arjuna" },
    { question: "What was the name of the forest that the Pandavas burned down to build their capital city Indraprastha?", options: ["Dwaita Forest", "Kamyaka Forest", "Khandava Forest", "Naimisha Forest"], answer: "Khandava Forest" },
    { question: "Who was the mighty son of Bhima and the demoness Hidimbi?", options: ["Iravan", "Abhimanyu", "Barbarika", "Ghatotkacha"], answer: "Ghatotkacha" },
    { question: "Which sage cursed King Pandu that he would die if he approached his wives with desire?", options: ["Rishi Durvasa", "Rishi Gautama", "Rishi Kindama", "Rishi Vashistha"], answer: "Rishi Kindama" },
    { question: "What was the name of Karna's adoptive father (the charioteer)?", options: ["Adhiratha", "Sanjaya", "Sudash", "Kripa"], answer: "Adhiratha" },
    { question: "Shikhandi, who played a crucial role in Bhishma's downfall, was the reincarnation of which princess?", options: ["Ambalika", "Amba", "Ambika", "Madri"], answer: "Amba" },

    // General Knowledge (15 Medium to Hard)
    { question: "Which elementary particle is considered the carrier of the electromagnetic force?", options: ["Electron", "Gluon", "Photon", "Boson"], answer: "Photon" },
    { question: "What is the rarest naturally occurring blood type among humans globally?", options: ["O Negative", "AB Negative", "B Negative", "A Negative"], answer: "AB Negative" },
    { question: "The 'Coriolis Effect' is primarily responsible for which phenomenon on Earth?", options: ["Tides", "Magnetic Field", "Direction of ocean currents and cyclones", "Earthquakes"], answer: "Direction of ocean currents and cyclones" },
    { question: "In economics, what is the term for a situation where inflation is high, economic growth is slow, and unemployment remains high?", options: ["Recession", "Depression", "Deflation", "Stagflation"], answer: "Stagflation" },
    { question: "Which layer of the Earth's atmosphere contains the ozone layer?", options: ["Troposphere", "Mesosphere", "Stratosphere", "Thermosphere"], answer: "Stratosphere" },
    { question: "What is the primary function of the Golgi apparatus in a biological cell?", options: ["Energy production", "Packaging and processing proteins", "DNA replication", "Waste disposal"], answer: "Packaging and processing proteins" },
    { question: "Who is the author of the famous philosophical work 'Critique of Pure Reason'?", options: ["Friedrich Nietzsche", "Immanuel Kant", "Rene Descartes", "John Locke"], answer: "Immanuel Kant" },
    { question: "In computer science, what does the acronym 'SQL' stand for?", options: ["System Query Language", "Structured Query Language", "Standard Question Logic", "Sequential Query List"], answer: "Structured Query Language" },
    { question: "What is the heaviest naturally occurring element on the periodic table by atomic weight?", options: ["Plutonium", "Uranium", "Lead", "Osmium"], answer: "Uranium" },
    { question: "Which ancient civilization built the isolated city of Machu Picchu?", options: ["Maya", "Aztec", "Inca", "Olmec"], answer: "Inca" },
    { question: "Which mathematical constant is approximately equal to 2.71828?", options: ["Pi 'π'", "Golden Ratio 'φ'", "Euler's Number 'e'", "Planck's Constant 'h'"], answer: "Euler's Number 'e'" },
    { question: "Who was the first woman to win a Nobel Prize, and also the first person to win twice?", options: ["Rosalind Franklin", "Mother Teresa", "Ada Lovelace", "Marie Curie"], answer: "Marie Curie" },
    { question: "In physics, what principle asserts it is impossible to simultaneously know the exact position and momentum of a particle?", options: ["Pauli Exclusion Principle", "Heisenberg Uncertainty Principle", "Schrodinger's Cat", "Bohr Model"], answer: "Heisenberg Uncertainty Principle" },
    { question: "What is the longest muscle in the human body?", options: ["Gluteus Maximus", "Sartorius muscle", "Femur", "Biceps"], answer: "Sartorius muscle" },
    { question: "Which treaty officially ended World War I between Germany and the Allied Powers in 1919?", options: ["Treaty of Paris", "Treaty of Versailles", "Treaty of Geneva", "Treaty of Tordesillas"], answer: "Treaty of Versailles" },

    // Relations (10 Medium)
    { question: "Pointing to a photograph of a boy Suresh said, 'He is the son of the only son of my mother.' How is Suresh related to that boy?", options: ["Brother", "Uncle", "Cousin", "Father"], answer: "Father" },
    { question: "If A is the brother of B; B is the sister of C; and C is the father of D, how D is related to A?", options: ["Brother", "Sister", "Nephew", "Cannot be determined"], answer: "Cannot be determined" },
    { question: "Pointing to a lady, a man said, 'The son of her only brother is the brother of my wife.' How is the lady related to the man?", options: ["Mother's sister", "Grandmother", "Sister of father-in-law", "Mother-in-law"], answer: "Sister of father-in-law" },
    { question: "Introducing a boy, a girl said, 'He is the son of the daughter of the father of my uncle.' How is the boy related to the girl?", options: ["Brother", "Nephew", "Uncle", "Son-in-law"], answer: "Brother" },
    { question: "Pointing to a photograph, a woman says, 'This man's son's sister is my mother-in-law.' How is the woman's husband related to the man in the photograph?", options: ["Grandson", "Son", "Nephew", "Son-in-law"], answer: "Grandson" },
    { question: "A and B are brothers. C and D are sisters. A's son is D's brother. How is B related to C?", options: ["Father", "Brother", "Grandfather", "Uncle"], answer: "Uncle" },
    { question: "Pointing towards a person, a man said to a woman, 'His mother is the only daughter of your father.' How is the woman related to that person?", options: ["Aunt", "Sister", "Mother", "Wife"], answer: "Mother" },
    { question: "Q's mother is sister of P and daughter of M. S is daughter of P and sister of T. How is M related to T?", options: ["Grandmother directly", "Grandfather clearly", "Grandmother or Grandfather", "None of these"], answer: "Grandmother or Grandfather" },
    { question: "Pointing to a gentleman, Deepak said, 'His only brother is the father of my daughter's father.' How is the gentleman related to Deepak?", options: ["Grandfather", "Father", "Brother-in-law", "Uncle"], answer: "Uncle" },
    { question: "Pointing to a woman, Abhijit said, 'Her granddaughter is the only daughter of my brother.' How is the woman related to Abhijit?", options: ["Sister", "Grandmother", "Mother-in-law", "Mother"], answer: "Mother" },

    // Countries & Capitals (10 Medium to Hard)
    { question: "What is the capital of Australia?", options: ["Sydney", "Melbourne", "Canberra", "Brisbane"], answer: "Canberra" },
    { question: "What is the capital of Canada?", options: ["Toronto", "Vancouver", "Montreal", "Ottawa"], answer: "Ottawa" },
    { question: "Which city serves as the capital of New Zealand?", options: ["Auckland", "Wellington", "Christchurch", "Hamilton"], answer: "Wellington" },
    { question: "What is the capital city of Turkey?", options: ["Istanbul", "Ankara", "Izmir", "Antalya"], answer: "Ankara" },
    { question: "Which of these is the capital of Brazil?", options: ["Rio de Janeiro", "São Paulo", "Brasília", "Salvador"], answer: "Brasília" },
    { question: "What is the capital of the African nation of Kenya?", options: ["Mombasa", "Addis Ababa", "Nairobi", "Kampala"], answer: "Nairobi" },
    { question: "Which city is the capital of Argentina?", options: ["Santiago", "Lima", "Buenos Aires", "Bogotá"], answer: "Buenos Aires" },
    { question: "What is the capital of South Korea?", options: ["Pyongyang", "Seoul", "Busan", "Incheon"], answer: "Seoul" },
    { question: "Which European city is the capital of Switzerland?", options: ["Zurich", "Geneva", "Bern", "Basel"], answer: "Bern" },
    { question: "What is the capital of Vietnam?", options: ["Ho Chi Minh City", "Hanoi", "Da Nang", "Nha Trang"], answer: "Hanoi" },

    // Cricket in Recent Years (10 Medium)
    { question: "Which country won the ICC Men's T20 World Cup in 2022?", options: ["Pakistan", "India", "England", "Australia"], answer: "England" },
    { question: "Who was the most expensive player bought in the IPL 2024 auction?", options: ["Pat Cummins", "Mitchell Starc", "Sam Curran", "Cameron Green"], answer: "Mitchell Starc" },
    { question: "Which player scored the most runs in the ICC Men's Cricket World Cup 2023?", options: ["Quinton de Kock", "Rohit Sharma", "Virat Kohli", "Daryl Mitchell"], answer: "Virat Kohli" },
    { question: "Which team won the inaugural ICC World Test Championship (WTC) in 2021?", options: ["India", "Australia", "England", "New Zealand"], answer: "New Zealand" },
    { question: "Who was the captain of the Indian women's cricket team that won the gold medal at the 2022 Asian Games?", options: ["Smriti Mandhana", "Mithali Raj", "Harmanpreet Kaur", "Shafali Verma"], answer: "Harmanpreet Kaur" },
    { question: "In 2023, which bowler became the fastest to reach 50 wickets in ODI World Cup history?", options: ["Mitchell Starc", "Mohammed Shami", "Trent Boult", "Jasprit Bumrah"], answer: "Mohammed Shami" },
    { question: "Who won the ICC Men's ODI Cricketer of the Year award for 2023?", options: ["Shubman Gill", "Virat Kohli", "Travis Head", "Babar Azam"], answer: "Virat Kohli" },
    { question: "Which country hosted the ICC Men's Cricket World Cup in 2023?", options: ["Australia", "England", "South Africa", "India"], answer: "India" },
    { question: "Which franchise won the 2023 season of the Indian Premier League (IPL)?", options: ["Gujarat Titans", "Mumbai Indians", "Chennai Super Kings", "Royal Challengers Bangalore"], answer: "Chennai Super Kings" },
    { question: "In 2022, who broke the record for the fastest double century in men's ODIs?", options: ["Chris Gayle", "Ishan Kishan", "Glenn Maxwell", "Shubman Gill"], answer: "Ishan Kishan" }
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

        socket.emit('answerAck');
        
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

    // Host reveals answer
    socket.on('revealAnswer', () => {
        if (socket.id === gameState.hostId) {
            const q = questions[gameState.currentQuestionIndex];
            
            // Send answerResult to all students individually
            for(let socketId in gameState.players) {
                let p = gameState.players[socketId];
                io.to(socketId).emit('answerResult', {
                    isCorrect: p.isCorrectThisRound,
                    correctAnswer: q.answer,
                    score: p.score
                });
            }
            
            // Update host screen
            io.to(gameState.hostId).emit('answerRevealed', q.answer);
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
