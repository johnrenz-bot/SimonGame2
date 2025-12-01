
$(document).ready(function () {
    const scoreboard = $('#score');
    const roundEl = $('#round');
    const bestEl = $('#best');
    const boxes = [$('#box1'), $('#box2'), $('#box3'), $('#box4')];
    const modal = $('#modal');
    const modalText = $('#modal-text');
    const modalBtn = $('#modal-btn');
    const startBtn = $('#btn');
    const restartBtn = $('#restart');
    const strictBtn = $('#strict');

    let score = 0;
    let round = 1;
    let best = Number(localStorage.getItem('simon-best') || 0);
    let sequence = [];
    let playerSequence = [];
    let clickable = false;
    let strict = false;

    bestEl.text(best);

    function updateScoreboard() {
        scoreboard.text(score);
        roundEl.text(round);
    }

    function animateBox(box) {
        box.addClass('glow');
        setTimeout(() => box.removeClass('glow'), 300);
    }

    function flashSequence(callback) {
        let i = 0;
        boxes.forEach(b => b.addClass('disabled'));
        const interval = setInterval(() => {
            animateBox(sequence[i]);
            i++;
            if (i >= sequence.length) {
                clearInterval(interval);
                setTimeout(() => {
                    boxes.forEach(b => b.removeClass('disabled'));
                    clickable = true;
                    if (callback) callback();
                }, 300);
            }
        }, 650);
    }

    function showModal(message, cb) {
        modalText.text(message);
        modal.removeClass('hidden');
        modalBtn.off('click').on('click', function () {
            modal.addClass('hidden');
            if (cb) cb();
        });
    }

    function startRound(useModal = true) {
        playerSequence = [];
        clickable = false;
        const newBox = boxes[Math.floor(Math.random() * boxes.length)];
        sequence.push(newBox);
        if (useModal) {
            showModal(`Round ${round} Start`, () => flashSequence());
        } else {
            flashSequence();
        }
    }

    function resetGame() {
        score = 0;
        round = 1;
        sequence = [];
        playerSequence = [];
        updateScoreboard();
    }

    function endGame() {
        if (score > best) {
            best = score;
            localStorage.setItem('simon-best', best);
            bestEl.text(best);
        }
        resetGame();
    }

    function handlePlayerClick(box) {
        if (!clickable) return;
        playerSequence.push(box);
        animateBox(box);
        const i = playerSequence.length - 1;
        if (playerSequence[i][0].id !== sequence[i][0].id) {
            clickable = false;
            if (strict) {
                showModal('Wrong! Strict mode: restarting.', () => { endGame(); startRound(); });
                return;
            }
            showModal('Wrong! Try again.', () => { flashSequence(); });
            return;
        }
        if (playerSequence.length === sequence.length) {
            score += sequence.length;
            round++;
            updateScoreboard();
            setTimeout(() => startRound(false), 700);
        }
    }

    boxes.forEach(box => box.on('click', function () { handlePlayerClick(box); }));

    startBtn.on('click', function () { startRound(); });
    restartBtn.on('click', function () { resetGame(); });
    strictBtn.on('click', function () { strict = !strict; strictBtn.text(`Strict: ${strict ? 'On' : 'Off'}`); });

    updateScoreboard();
});
