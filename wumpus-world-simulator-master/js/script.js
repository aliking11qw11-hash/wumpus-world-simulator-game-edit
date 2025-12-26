var canvas, ctx, keys, env, isAlive = true, isFinished = false, player;

function restart() {
    env = new Environment(15, 8, 64, 64);

    // وحوش عشوائية
    env.wumpus = [];
    for (let i = 0; i < 3; i++) {
        env.wumpus.push({ x: Math.floor(Math.random() * env.i), y: Math.floor(Math.random() * env.j) });
    }

    // توليد NPCs عشوائية
    env.npcs = [];
    let npcCount = 3;
    for (let n = 0; n < npcCount; n++) {
        let npcX, npcY, conflict;
        do {
            conflict = false;
            npcX = Math.floor(Math.random() * env.i);
            npcY = Math.floor(Math.random() * env.j);
            if (npcX === 0 && npcY === 0) conflict = true;
            env.wumpus.forEach(w => { if (w.x === npcX && w.y === npcY) conflict = true; });
            env.golds.forEach(g => { if (g.x === npcX && g.y === npcY) conflict = true; });
            env.holes.forEach(h => { if (h.x === npcX && h.y === npcY) conflict = true; });
            env.npcs.forEach(existing => { if (existing.x === npcX && existing.y === npcY) conflict = true; });
        } while(conflict);
        env.npcs.push({ x: npcX, y: npcY, active: true, type: "wolf" });
    }

    // إضافة Hunter
    let hunter = { x: Math.floor(Math.random() * env.i), y: Math.floor(Math.random() * env.j), active: true, type: "hunter" };
    while ((hunter.x === 0 && hunter.y === 0) || env.npcs.some(n => n.x === hunter.x && n.y === hunter.y)) {
        hunter.x = Math.floor(Math.random() * env.i);
        hunter.y = Math.floor(Math.random() * env.j);
    }
    env.npcs.push(hunter);

    player = new Player(env, 0, 0);

    $("#modal-win").modal("hide");
    $("#modal-game-over").modal("hide");
    $('#btn-remove-walls').prop('checked', false);

    resources.stop("game-over");
    resources.stop("win");
    resources.play("theme", false);

    isAlive = true;
    isFinished = false;

    animate();
}

function resizeCanvas() {
    canvas.width = env.width * env.i;
    canvas.height = env.height * env.j;
}

function onKeydown(e) {
    keys.onKeyDown(e);
    animate();
}

function moveWumpusRandomly() {
    env.wumpus.forEach(w => {
        let dx = Math.floor(Math.random() * 3) - 1;
        let dy = Math.floor(Math.random() * 3) - 1;
        if (dx === 0 && dy === 0) dx = Math.random() > 0.5 ? 1 : -1;
        w.x = Math.min(Math.max(w.x + dx, 0), env.i - 1);
        w.y = Math.min(Math.max(w.y + dy, 0), env.j - 1);
    });
}

function moveHunter() {
    if(!env.npcs) return;
    env.npcs.forEach(npc => {
        if(npc.active && npc.type === "hunter"){
            let dx = Math.floor(Math.random() * 3) - 1;
            let dy = Math.floor(Math.random() * 3) - 1;
            npc.x = Math.min(Math.max(npc.x + dx, 0), env.i - 1);
            npc.y = Math.min(Math.max(npc.y + dy, 0), env.j - 1);

            const pi = player.getPosI ? player.getPosI() : player.x;
            const pj = player.getPosJ ? player.getPosJ() : player.y;
            if(npc.x === pi && npc.y === pj){
                isAlive = false;
            }
        }
    });
}

function update() {
    if (!player) return;

    if (player.update(keys)) player.score -= 10;

    if (env.npcs && env.npcs.length > 0) {
        env.npcs.forEach(npc => {
            if (npc.active && npc.type === "wolf") {
                const pi = player.getPosI ? player.getPosI() : player.x;
                const pj = player.getPosJ ? player.getPosJ() : player.y;
                if (pi === npc.x && pj === npc.y) {
                    npc.active = false;
                    player.score += 500;
                    resources.play("gold");
                    alert("لقد حصلت على مكافأة!");
                }
            }
        });
    }

    var deadWumpus = player.kill(keys);
    if (deadWumpus) {
        player.score += 1000;
        env.removeWumpus(deadWumpus);
    }

    var capturedGold = player.capture(keys);
    if (capturedGold) {
        player.score += 1000;
        env.removeGold(capturedGold);
        resources.play("gold");
        if (env.golds.length === 0) isFinished = true;
    }

    if (env.hasAHole(player) || env.hasAWumpus(player)) isAlive = false;

    $("#score").html(player.score);
    $("#arrow").html(player.arrow);
    $("#gold").html(env.golds.length);

    moveWumpusRandomly();
    moveHunter();

    if (!isAlive) displayGameOver();
    if (isFinished) displayCongratulations();
}

function displayGameOver() {
    $("#modal-game-over").modal("show");
    resources.play("game-over", false);
    resources.stop("theme");
}

function displayCongratulations() {
    $("#modal-win").modal("show");
    resources.play("win", false);
    resources.stop("theme");
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (env) env.draw(ctx);
    if (player) player.draw(ctx);
}

function animate() {
    update();
    draw();
}

$(function () {
    canvas = document.getElementById("canvas");
    ctx = canvas.getContext("2d");
    keys = new Keys();

    $(".btn-restart").click(restart);

    resources.load().then(() => {
        resources.images['wolf'] = new Image();
        resources.images['wolf'].src = "img/wolf.jpg"; 

        resources.images['hunter'] = new Image();
        resources.images['hunter'].src = "img/hunter.jpg"; // Hunter الجديد

        resources.play("theme", false);
        restart();
        resizeCanvas();
        window.addEventListener("keydown", onKeydown, false);
    });
});










// var canvas, ctx, keys, env, isAlive = true, isFinished = false, player;

// function restart() {
//     env = new Environment(15, 8, 64, 64);

//     // وحوش عشوائية
//     env.wumpus = [];
//     for (let i = 0; i < 3; i++) {
//         env.wumpus.push({ x: Math.floor(Math.random() * env.width), y: Math.floor(Math.random() * env.height) });
//     }

//    // ---------------- توليد NPCs عشوائية ----------------
// env.npcs = [];
// let npcCount = 3; // عدد الـNPCs
// for (let n = 0; n < npcCount; n++) {
//     let npcX, npcY, conflict;
//     do {
//         conflict = false;
//         npcX = Math.floor(Math.random() * env.i);
//         npcY = Math.floor(Math.random() * env.j);

//         // التأكد أن الـNPC الجديد ما يقع على اللاعب
//         if (npcX === 0 && npcY === 0) conflict = true;

//         // التأكد أن الـNPC الجديد ما يقع على وحوش
//         env.wumpus.forEach(w => {
//             if (w.x === npcX && w.y === npcY) conflict = true;
//         });

//         // التأكد أن الـNPC الجديد ما يقع على الذهب
//         env.golds.forEach(g => {
//             if (g.x === npcX && g.y === npcY) conflict = true;
//         });

//         // التأكد أن الـNPC الجديد ما يقع على الحفر
//         env.holes.forEach(h => {
//             if (h.x === npcX && h.y === npcY) conflict = true;
//         });

//         // التأكد أن الـNPC الجديد ما يتكرر مع NPC آخر
//         env.npcs.forEach(existing => {
//             if (existing.x === npcX && existing.y === npcY) conflict = true;
//         });

//     } while(conflict);

//     env.npcs.push({ x: npcX, y: npcY, active: true });
// }


//     player = new Player(env, 0, 0);

//     $("#modal-win").modal("hide");
//     $("#modal-game-over").modal("hide");
//     $('#btn-remove-walls').prop('checked', false);

//     resources.stop("game-over");
//     resources.stop("win");
//     resources.play("theme", false);

//     isAlive = true;
//     isFinished = false;

//     animate();
// }

// function resizeCanvas() {
//     canvas.width = env.width * env.i;
//     canvas.height = env.height * env.j;
// }

// function onKeydown(e) {
//     keys.onKeyDown(e);
//     animate();
// }

// function moveWumpusRandomly() {
//     env.wumpus.forEach(w => {
//         let dx = Math.floor(Math.random() * 3) - 1;
//         let dy = Math.floor(Math.random() * 3) - 1;
//         if (dx === 0 && dy === 0) dx = Math.random() > 0.5 ? 1 : -1;
//         w.x = Math.min(Math.max(w.x + dx, 0), env.width - 1);
//         w.y = Math.min(Math.max(w.y + dy, 0), env.height - 1);
//     });
// }

// function update() {
//     if (!player) return;

//     if (player.update(keys)) player.score -= 10;

//     if (env.npcs && env.npcs.length > 0) {
//         env.npcs.forEach(npc => {
//             if (npc.active) {
//                 const pi = player.getPosI ? player.getPosI() : player.x;
//                 const pj = player.getPosJ ? player.getPosJ() : player.y;
//                 if (pi === npc.x && pj === npc.y) {
//                     npc.active = false;
//                     player.score += 500;
//                     resources.play("gold");
//                     alert("لقد حصلت على مكافأة!");
//                 }
//             }
//         });
//     }

//     var deadWumpus = player.kill(keys);
//     if (deadWumpus) {
//         player.score += 1000;
//         env.removeWumpus(deadWumpus);
//     }

//     var capturedGold = player.capture(keys);
//     if (capturedGold) {
//         player.score += 1000;
//         env.removeGold(capturedGold);
//         resources.play("gold");
//         if (env.golds.length === 0) isFinished = true;
//     }

//     if (env.hasAHole(player) || env.hasAWumpus(player)) isAlive = false;

//     $("#score").html(player.score);
//     $("#arrow").html(player.arrow);
//     $("#gold").html(env.golds.length);

//     moveWumpusRandomly();

//     if (!isAlive) displayGameOver();
//     if (isFinished) displayCongratulations();
// }

// function displayGameOver() {
//     $("#modal-game-over").modal("show");
//     resources.play("game-over", false);
//     resources.stop("theme");
// }

// function displayCongratulations() {
//     $("#modal-win").modal("show");
//     resources.play("win", false);
//     resources.stop("theme");
// }

// function draw() {
//     ctx.clearRect(0, 0, canvas.width, canvas.height);
//     if (env) env.draw(ctx);
//     if (player) player.draw(ctx);
// }

// function animate() {
//     update();
//     draw();
// }

// $(function () {
//     canvas = document.getElementById("canvas");
//     ctx = canvas.getContext("2d");
//     keys = new Keys();

//     $(".btn-restart").click(restart);

//     resources.load().then(() => {
//         // تحميل صورة الـNPC
//         resources.images['wolf'] = new Image();
//         resources.images['wolf'].src = "img/wolf.jpg"; // ضع الصورة داخل مجلد img
//         resources.play("theme", false);
//         restart();
//         resizeCanvas();
//         window.addEventListener("keydown", onKeydown, false);
//     });
// });