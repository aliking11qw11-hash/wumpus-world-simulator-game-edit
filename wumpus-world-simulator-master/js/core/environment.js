var Environment = function(i, j, width, height) {

    this.i = i;
    this.j = j;
    this.width = width;
    this.height = height;
    this.removeWalls = false;
    this.visible = [];
    this.holes = [];
    this.wumpus = [];
    this.golds = [];

    // ---------------- NPC SUPPORT ----------------
    this.npcs = []; // كل NPC: {x, y, active:true, type:"wolf" أو "hunter"}

    this.level = {};

    this.restart = function(){
        this.visible = this.getMatrix(this.i, this.j);
        this.visible[0][0] = 1;

        this.golds  = ArrayUtils.copy(this.level.golds);
        this.holes  = ArrayUtils.copy(this.level.holes);
        this.wumpus = ArrayUtils.copy(this.level.wumpus);

        if(this.npcs.length > 0){
            this.npcs.forEach(npc => npc.active = true);
        }
    };

    this.randomInitialization = function(){
        this.level = RandomUtils.getRandomLevel(this.i, this.j);
        this.restart();
    };

    this.getMatrix = function(maxI, maxJ, initialValue){
        var initialValue = initialValue || 0;
        var matrix = new Array(maxI);
        for (var i = 0; i < maxI; i++) {
            matrix[i] = new Array(maxJ);
            for(var j = 0; j < maxJ; j++){
                matrix[i][j] = initialValue;
            }
        }
        return matrix;
    };

    this.removeWumpus = function(deadWumpus){
        this.visible[deadWumpus[0]][deadWumpus[1]] = 1;
        this.wumpus = ArrayUtils.removeByValues(this.wumpus, [deadWumpus]);
    };

    this.removeGold = function(gold){
        this.golds = ArrayUtils.removeByValues(this.golds, [gold]);
    };

    this.contains = function(array, i, j){
        return this.get(array, i, j) != false;
    };

    this.get = function(array, i, j){
        return ArrayUtils.search(array, [i, j]);
    };

    this.hasAWumpus = function(player){
        for (let i = 0; i < this.wumpus.length; i++) {
            const w = this.wumpus[i];
            if (w[0] == player.getPosI() && w[1] == player.getPosJ()) {
                return true;
            }
        }
        return false;
    };

    this.hasAHole = function(player){
        for (let i = 0; i < this.holes.length; i++) {
            const h = this.holes[i];
            if (h[0] == player.getPosI() && h[1] == player.getPosJ()) {
                return true;
            }
        }
        return false;
    };

    // ---------------- DRAW ----------------
    this.draw = function(ctx){
        const breeze = $.i18n("breeze");
        const stench = $.i18n("stench");

        // ======= FLOOR =======
        for(var i = 0; i < this.i; i++){
            for(var j = 0; j < this.j; j++){
                ctx.drawImage(resources.images['floor'], i*this.width, j*this.height, this.width, this.height);
            }
        }

        // ======= HOLES =======
        for (let i = 0; i < this.holes.length; i++) {
            const hole = this.holes[i];
            ctx.drawImage(resources.images['hole'], hole[0]*this.width, hole[1]*this.height, this.width, this.height);

            this.drawText(ctx, breeze, hole[0], hole[1]+1, 3);
            this.drawText(ctx, breeze, hole[0], hole[1]-1, 3);
            this.drawText(ctx, breeze, hole[0]+1, hole[1], 3);
            this.drawText(ctx, breeze, hole[0]-1, hole[1], 3);
        }

        // ======= WUMPUS =======
        for (let i = 0; i < this.wumpus.length; i++) {
            const w = this.wumpus[i];
            ctx.drawImage(resources.images['wumpus'], w[0]*this.width, w[1]*this.height, this.width, this.height);

            this.drawText(ctx, stench, w[0], w[1]+1, 14);
            this.drawText(ctx, stench, w[0], w[1]-1, 14);
            this.drawText(ctx, stench, w[0]+1, w[1], 14);
            this.drawText(ctx, stench, w[0]-1, w[1], 14);
        }

        // ======= GOLD =======
        for (let i = 0; i < this.golds.length; i++) {
            const gold = this.golds[i];
            ctx.drawImage(resources.images['floor_gold'], gold[0]*this.width, gold[1]*this.height, this.width, this.height);
            ctx.drawImage(resources.images['gold'],       gold[0]*this.width, gold[1]*this.height, this.width, this.height);
        }

        // ======= WALLS (FOG) =======
        for(var i = 0; i < this.i; i++){
            for(var j = 0; j < this.j; j++){
                if(this.visible[i][j] == 0 && !this.removeWalls){
                    ctx.drawImage(resources.images['wall'], i*this.width, j*this.height, this.width, this.height);
                }
            }
        }

        // ======= NPCs INCLUDING HUNTER — ALWAYS VISIBLE ON TOP =======
        if(this.npcs.length > 0){
            this.npcs.forEach(npc => {
                if(npc.active){
                    const x = npc.x * this.width;
                    const y = npc.y * this.height;

                    if(npc.type === "hunter"){
                        ctx.drawImage(resources.images['hunter'], x, y, this.width, this.height);

                        // 🔥 إطار مرعب ومتوهج للHunter
                        ctx.save();
                        ctx.shadowColor = "red";
                        ctx.shadowBlur = 20;
                        ctx.strokeStyle = "darkred";
                        ctx.lineWidth = 4;
                        ctx.strokeRect(x, y, this.width, this.height);
                        ctx.restore();
                    } else {
                        ctx.drawImage(resources.images['wolf'], x, y, this.width, this.height);

                        ctx.strokeStyle = "white";
                        ctx.lineWidth = 2;
                        ctx.strokeRect(x, y, this.width, this.height);
                    }
                }
            });
        }

        // ======= GRID =======
        for (let i = 1; i < this.i; i++) {
            this.drawLine(ctx, i*this.width, 0, i*this.width, this.j*this.height);
        }
        for (let j = 1; j < this.j; j++) {
            this.drawLine(ctx, 0, j*this.height, this.i*this.width, j*this.height);
        }
    };

    this.drawText = function(ctx, text, i, j, offset){
        ctx.font="12px Verdana";
        ctx.fillStyle = 'white';
        ctx.textBaseline = "hanging";
        ctx.fillText(text, i*this.width+2, j*this.height+offset);
    };

    this.drawLine = function(ctx, x0, y0, x1, y1){
        ctx.strokeStyle = 'gray';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(x0+0.5, y0+0.5);
        ctx.lineTo(x1+0.5, y1+0.5);
        ctx.stroke();
    };

    this.randomInitialization();
};












/**************************************************
** GAME ENVIRONMENT CLASS WITH NPC SUPPORT FINAL
**************************************************/

// var Environment = function(i, j, width, height) {

//     this.i = i;
//     this.j = j;
//     this.width = width;
//     this.height = height;
//     this.removeWalls = false;
//     this.visible = [];
//     this.holes = [];
//     this.wumpus = [];
//     this.golds = [];

//     // ---------------- NPC SUPPORT ----------------
//     this.npcs = []; // كل NPC: {x, y, active:true}

//     this.level = {};

//     this.restart = function(){
//         this.visible = this.getMatrix(this.i, this.j);
//         this.visible[0][0] = 1;

//         this.golds  = ArrayUtils.copy(this.level.golds);
//         this.holes  = ArrayUtils.copy(this.level.holes);
//         this.wumpus = ArrayUtils.copy(this.level.wumpus);

//         if(this.npcs.length > 0){
//             this.npcs.forEach(npc => npc.active = true);
//         }
//     };

//     this.randomInitialization = function(){
//         this.level = RandomUtils.getRandomLevel(this.i, this.j);
//         this.restart();
//     };

//     this.getMatrix = function(maxI, maxJ, initialValue){
//         var initialValue = initialValue || 0;
//         var matrix = new Array(maxI);
//         for (var i = 0; i < maxI; i++) {
//             matrix[i] = new Array(maxJ);
//             for(var j = 0; j < maxJ; j++){
//                 matrix[i][j] = initialValue;
//             }
//         }
//         return matrix;
//     };

//     this.removeWumpus = function(deadWumpus){
//         this.visible[deadWumpus[0]][deadWumpus[1]] = 1;
//         this.wumpus = ArrayUtils.removeByValues(this.wumpus, [deadWumpus]);
//     };

//     this.removeGold = function(gold){
//         this.golds = ArrayUtils.removeByValues(this.golds, [gold]);
//     };

//     this.contains = function(array, i, j){
//         return this.get(array, i, j) != false;
//     }

//     this.get = function(array, i, j){
//         return ArrayUtils.search(array, [i, j]);
//     }

//     this.hasAWumpus = function(player){
//         for (let i = 0; i < this.wumpus.length; i++) {
//             const w = this.wumpus[i];
//             if (w[0] == player.getPosI() && w[1] == player.getPosJ()) {
//                 return true;
//             }
//         }
//         return false;
//     };

//     this.hasAHole = function(player){
//         for (let i = 0; i < this.holes.length; i++) {
//             const h = this.holes[i];
//             if (h[0] == player.getPosI() && h[1] == player.getPosJ()) {
//                 return true;
//             }
//         }
//         return false;
//     };

//     // ---------------- DRAW ----------------
//     this.draw = function(ctx){
//         const breeze = $.i18n("breeze");
//         const stench = $.i18n("stench");

//         // ======= FLOOR =======
//         for(var i = 0; i < this.i; i++){
//             for(var j = 0; j < this.j; j++){
//                 ctx.drawImage(resources.images['floor'], i*this.width, j*this.height, this.width, this.height);
//             }
//         }

//         // ======= HOLES =======
//         for (let i = 0; i < this.holes.length; i++) {
//             const hole = this.holes[i];
//             ctx.drawImage(resources.images['hole'], hole[0]*this.width, hole[1]*this.height, this.width, this.height);

//             this.drawText(ctx, breeze, hole[0], hole[1]+1, 3);
//             this.drawText(ctx, breeze, hole[0], hole[1]-1, 3);
//             this.drawText(ctx, breeze, hole[0]+1, hole[1], 3);
//             this.drawText(ctx, breeze, hole[0]-1, hole[1], 3);
//         }

//         // ======= WUMPUS =======
//         for (let i = 0; i < this.wumpus.length; i++) {
//             const w = this.wumpus[i];
//             ctx.drawImage(resources.images['wumpus'], w[0]*this.width, w[1]*this.height, this.width, this.height);

//             this.drawText(ctx, stench, w[0], w[1]+1, 14);
//             this.drawText(ctx, stench, w[0], w[1]-1, 14);
//             this.drawText(ctx, stench, w[0]+1, w[1], 14);
//             this.drawText(ctx, stench, w[0]-1, w[1], 14);
//         }

//         // ======= GOLD =======
//         for (let i = 0; i < this.golds.length; i++) {
//             const gold = this.golds[i];
//             ctx.drawImage(resources.images['floor_gold'], gold[0]*this.width, gold[1]*this.height, this.width, this.height);
//             ctx.drawImage(resources.images['gold'],       gold[0]*this.width, gold[1]*this.height, this.width, this.height);
//         }

//         // ======= WALLS (FOG) =======
//         for(var i = 0; i < this.i; i++){
//             for(var j = 0; j < this.j; j++){
//                 if(this.visible[i][j] == 0 && !this.removeWalls){
//                     ctx.drawImage(resources.images['wall'], i*this.width, j*this.height, this.width, this.height);
//                 }
//             }
//         }

//         // ======= NPC — ALWAYS VISIBLE ON TOP =======
//         if(this.npcs.length > 0){
//             this.npcs.forEach(npc => {
//                 if(npc.active){
//                     const x = npc.x * this.width;
//                     const y = npc.y * this.height;

//                     // صورة NPC
//                     ctx.drawImage(resources.images['wolf'], x, y, this.width, this.height);

//                     // إطار أبيض دائم حول NPC
//                     ctx.strokeStyle = "white";
//                     ctx.lineWidth = 2;
//                     ctx.strokeRect(x, y, this.width, this.height);
//                 }
//             });
//         }

//         // ======= GRID =======
//         for (let i = 1; i < this.i; i++) {
//             this.drawLine(ctx, i*this.width, 0, i*this.width, this.j*this.height);
//         }
//         for (let j = 1; j < this.j; j++) {
//             this.drawLine(ctx, 0, j*this.height, this.i*this.width, j*this.height);
//         }
//     };

//     this.drawText = function(ctx, text, i, j, offset){
//         ctx.font="12px Verdana";
//         ctx.fillStyle = 'white';
//         ctx.textBaseline = "hanging";
//         ctx.fillText(text, i*this.width+2, j*this.height+offset);
//     };

//     this.drawLine = function(ctx, x0, y0, x1, y1){
//         ctx.strokeStyle = 'gray';
//         ctx.lineWidth = 1.0;
//         ctx.beginPath();
//         ctx.moveTo(x0+0.5, y0+0.5);
//         ctx.lineTo(x1+0.5, y1+0.5);
//         ctx.stroke();
//     };

//     this.randomInitialization();
// };
