
$(document).ready(function () {
    let score = 0, round = 1, strict = false, soundEnabled = true, clickable = false;
    let sequence = [], player = [];
    const bestEl = $("#best"), scoreEl = $("#score"), roundEl = $("#round");
    bestEl.text(localStorage.getItem("best") || 0);
    const boxes = [$("#box1"), $("#box2"), $("#box3"), $("#box4")];

    function glow(box) {
        let id = box.attr("id");
        if (id === "box1") box.addClass("glow-red");
        if (id === "box2") box.addClass("glow-green");
        if (id === "box3") box.addClass("glow-blue");
        if (id === "box4") box.addClass("glow-yellow");
        setTimeout(() => box.removeClass("glow-red glow-green glow-blue glow-yellow"), 300);
    }

    function playSound() {
        if (soundEnabled) document.getElementById("clickSound").cloneNode(true).play();
    }

    function flashSequence() {
        let i = 0; clickable = false;
        boxes.forEach(b => b.addClass("disabled"));
        let interval = setInterval(() => {
            let box = sequence[i];
            glow(box); playSound();
            i++;
            if (i >= sequence.length) {
                clearInterval(interval);
                setTimeout(() => { boxes.forEach(b => b.removeClass("disabled")); clickable = true; }, 350);
            }
        }, 650);
    }

    function newRound(showModal) {
        player = []; clickable = false;
        let next = boxes[Math.floor(Math.random() * 4)];
        sequence.push(next);
        roundEl.text(round);
        if (showModal) {
            $("#modal-title").text("Round " + round + " Start");
            $("#modal-text").text("Watch closely — then repeat the sequence.");
            $("#modal-btn").text("Start");
            $("#modal").removeClass("hidden");
            $("#modal-btn").off().on("click", () => {
                $("#modal").addClass("hidden");
                flashSequence();
            });
        } else flashSequence();
    }

    function reset() {
        score = 0; round = 1; sequence = []; player = [];
        scoreEl.text(score); roundEl.text(round);
    }

    function handleWrong() {
        score = 0; round = 1;
        scoreEl.text(score); roundEl.text(round);
        sequence = []; player = [];
        $("#btn").removeClass("hidden");
        $("#modal-title").text("SKILLS ISSUE");
        $("#modal-text").text("You fumbled that round. Ready to try again?");
        $("#modal-btn").text("Try Again");
        $("#modal").removeClass("hidden");
        $("#modal-btn").off().on("click", () => {
            $("#modal").addClass("hidden");
            $("#btn").removeClass("hidden");
        });
    }

    function clickBox(box) {
        if (!clickable) return;
        player.push(box); glow(box); playSound();
        let i = player.length - 1;
        if (player[i].attr("id") !== sequence[i].attr("id")) {
            clickable = false;
            if (strict) {
                $("#modal-title").text("SKILLS ISSUE");
                $("#modal-text").text("Game over. Strict mode is enabled.");
                $("#modal-btn").text("Restart");
                $("#modal").removeClass("hidden");
                $("#modal-btn").off().on("click", () => {
                    $("#modal").addClass("hidden");
                    $("#btn").removeClass("hidden");
                    reset();
                });
            } else {
                handleWrong();
            }
            return;
        }
        if (player.length === sequence.length) {
            score += sequence.length; scoreEl.text(score);
            if (score > (localStorage.getItem("best") || 0)) { localStorage.setItem("best", score); bestEl.text(score); }
            round++; setTimeout(() => newRound(false), 700);
        }
    }

    boxes.forEach(b => b.on("click", () => clickBox(b)));
    $("#btn").on("click", () => {
        $("#btn").addClass("hidden");
        sequence = []; player = [];
        score = 0; scoreEl.text(score);
        round = 1; roundEl.text(round);
        newRound(true);
    });
    $("#restart").on("click", () => {
        reset();
        $("#btn").removeClass("hidden");
    });
    $("#strict").on("click", () => { strict = !strict; $("#strict").text("Strict: " + (strict ? "On" : "Off")); });
    $("#soundToggle").on("click", () => { soundEnabled = !soundEnabled; $("#soundToggle").text("Sound: " + (soundEnabled ? "On" : "Off")); });
});
