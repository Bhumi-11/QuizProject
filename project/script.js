let currentRole = "";
let quizData = JSON.parse(localStorage.getItem('savedQuiz')) || [];
let studentState = { index: 0, score: 0 };

function navigate(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.getElementById(viewId).classList.remove('hidden');
}

// Role Selection
function selectRole(role) {
    currentRole = role;
    if (role === 'teacher') {
        document.getElementById('q-count').innerText = quizData.length;
        navigate('view-create');
    } else {
        startStudentQuiz();
    }
}

// Teacher: Save Question to LocalStorage
function saveQuestion() {
    const qText = document.getElementById('q-text').value;
    const opts = [
        document.getElementById('opt-0').value,
        document.getElementById('opt-1').value,
        document.getElementById('opt-2').value,
        document.getElementById('opt-3').value
    ];
    const correctIdx = document.querySelector('input[name="correct-idx"]:checked').value;

    if (qText && opts.every(o => o.trim() !== "")) {
        quizData.push({
            question: qText,
            options: opts,
            correct: opts[correctIdx]
        });
        
        localStorage.setItem('savedQuiz', JSON.stringify(quizData));
        document.getElementById('q-count').innerText = quizData.length;

        // Reset fields
        document.getElementById('q-text').value = "";
        opts.forEach((_, i) => document.getElementById(`opt-${i}`).value = "");
    } else {
        alert("Fill all fields!");
    }
}

// Student: Give Test
function startStudentQuiz() {
    navigate('view-quiz');
    if (quizData.length === 0) {
        document.getElementById('quiz-content').classList.add('hidden');
        document.getElementById('no-quiz-msg').classList.remove('hidden');
        return;
    }
    loadQuestion();
}

function loadQuestion() {
    const q = quizData[studentState.index];
    document.getElementById('display-q-text').innerText = q.question;
    document.getElementById('progress-bar').style.width = `${(studentState.index / quizData.length) * 100}%`;
    
    const container = document.getElementById('display-options');
    container.innerHTML = "";

    q.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'opt-btn';
        btn.innerText = opt;
        btn.onclick = () => checkAnswer(opt, btn);
        container.appendChild(btn);
    });
}

function checkAnswer(selected, btn) {
    const correct = quizData[studentState.index].correct;
    const feedback = document.getElementById('feedback-msg');
    
    document.querySelectorAll('.opt-btn').forEach(b => b.disabled = true);

    if (selected === correct) {
        studentState.score++;
        btn.classList.add('correct');
        feedback.innerHTML = "Correct!";
    } else {
        btn.classList.add('wrong');
        feedback.innerHTML = `Wrong! Correct: ${correct}`;
    }

    setTimeout(() => {
        studentState.index++;
        feedback.innerText = "";
        if (studentState.index < quizData.length) {
            loadQuestion();
        } else {
            showResults();
        }
    }, 1500);
}

function showResults() {
    navigate('view-results');
    document.getElementById('res-score').innerText = `${studentState.score} / ${quizData.length}`;
}