const crypto = require("crypto");
const { UserType } = require("./models/userType");
const { Lobby, Player } = require("./models/lobby");

const lobbies = Object.create(null);

function generatePin() {
    let pin = Math.floor(100000 + Math.random() * 900000).toString();
    while (lobbies[pin]) {
        pin = Math.floor(100000 + Math.random() * 900000).toString();
    }
    return pin;
}

function cleanNickname(value) {
    return typeof value === "string" ? value.trim().slice(0, 30) : "";
}

function playersForClient(lobby) {
    return lobby.players.map(player => ({
        nickname: player.nickname,
        userType: player.userType,
        connected: player.connected
    }));
}

function emitPlayers(io, pin, lobby) {
    io.to(pin).emit("playersUpdated", { players: playersForClient(lobby) });
}

function closeLobby(io, socket, pin, lobby) {
    socket.to(pin).emit("lobbyClosed");
    for (const player of lobby.players) {
        const memberSocket = player.socketId && io.sockets.sockets.get(player.socketId);
        if (memberSocket) {
            memberSocket.leave(pin);
        }
    }
    delete lobbies[pin];
}

function findPlayerBySocket(lobby, socketId) {
    return lobby.players.find(player => player.socketId === socketId);
}

function emitRoundToPlayer(io, pin, lobby, player) {
    const round = lobby.currentRound;
    if (!round || !player.connected || !player.socketId) {
        return;
    }

    const visibleAssignments = {};
    for (const [playerId, assignment] of Object.entries(round.assignment)) {
        if (playerId !== player.playerId) {
            visibleAssignments[playerId] = assignment;
        }
    }

    io.to(player.socketId).emit("roundStart", {
        pin,
        nickname: player.nickname,
        alreadyGuessed: Boolean(round.guesses[player.playerId]),
        roundInfo: {
            roundNum: round.roundNum,
            assignment: visibleAssignments
        }
    });
}

function emitRound(io, pin, lobby) {
    for (const player of lobby.players) {
        emitRoundToPlayer(io, pin, lobby, player);
    }
}

function returnLobbyWithError(io, pin, lobby, message) {
    lobby.status = "lobby";
    lobby.currentRound = null;
    io.to(pin).emit("lobbyError", {
        message,
        players: playersForClient(lobby),
        navigate: { name: "lobby", pin }
    });
}

function beginNextRound(io, pin, lobby, roundNumber) {
    const round = lobby.GetRoundInfo(roundNumber);
    if (round.message) {
        returnLobbyWithError(io, pin, lobby, round.message);
        return false;
    }

    lobby.currentRound = round;
    lobby.status = "playing";
    emitRound(io, pin, lobby);
    return true;
}

function advanceRoundIfReady(io, pin, lobby) {
    if (lobby.status !== "playing" || !lobby.currentRound) {
        return false;
    }

    const allConnected = lobby.players.length > 0 &&
        lobby.players.every(player => player.connected && player.socketId);
    if (!allConnected || !lobby.currentRound.AreAllPlayersDone()) {
        return false;
    }

    return beginNextRound(io, pin, lobby, lobby.rounds.length + 1);
}

function registerSocketEvents(io, socket) {
    socket.on("createLobby", (data = {}) => {
        const nickname = cleanNickname(data.nickname);
        if (!nickname) {
            socket.emit("lobbyError", { message: "Falta escribir tu nickname" });
            return;
        }

        const pin = generatePin();
        const playerId = crypto.randomUUID();
        const player = new Player(nickname, socket.id, UserType.HOST, playerId);
        const lobby = new Lobby([player]);
        lobbies[pin] = lobby;

        socket.join(pin);
        socket.emit("lobbyCreated", {
            pin,
            playerId,
            userType: UserType.HOST,
            nickname
        });
        emitPlayers(io, pin, lobby);
    });

    socket.on("joinLobby", (data = {}) => {
        const nickname = cleanNickname(data.nickname);
        const pin = typeof data.pin === "string" ? data.pin.trim() : "";
        const lobby = lobbies[pin];

        if (!nickname) {
            socket.emit("lobbyError", { message: "Falta escribir tu nickname" });
            return;
        }
        if (!lobby) {
            socket.emit("lobbyError", { message: "El lobby no existe." });
            return;
        }
        if (lobby.status !== "lobby") {
            socket.emit("lobbyError", { message: "La partida ya comenzó." });
            return;
        }

        const duplicateName = lobby.players.some(player =>
            player.nickname.toLocaleLowerCase() === nickname.toLocaleLowerCase()
        );
        if (duplicateName) {
            socket.emit("lobbyError", { message: "Ya hay un jugador con ese nombre." });
            return;
        }

        const playerId = crypto.randomUUID();
        const player = new Player(nickname, socket.id, UserType.CLIENT, playerId);
        lobby.players.push(player);

        socket.join(pin);
        socket.emit("lobbyJoined", {
            pin,
            playerId,
            userType: UserType.CLIENT,
            nickname
        });
        emitPlayers(io, pin, lobby);
    });

    socket.on("disconnect", () => {
        for (const [pin, lobby] of Object.entries(lobbies)) {
            const player = findPlayerBySocket(lobby, socket.id);
            if (!player) {
                continue;
            }

            player.connected = false;
            player.socketId = null;
            if (lobby.status === "registering") {
                lobby.RemoveCharacters(player.playerId);
            }

            emitPlayers(io, pin, lobby);
            break;
        }
    });

    socket.on("leaveLobby", (data = {}) => {
        const pin = typeof data.pin === "string" ? data.pin.trim() : "";
        const lobby = lobbies[pin];
        const player = lobby && findPlayerBySocket(lobby, socket.id);

        if (!lobby || !player) {
            socket.emit("lobbyError", { message: "No formas parte de este lobby." });
            return;
        }

        const nickname = player.nickname;
        if (player.userType === UserType.HOST) {
            closeLobby(io, socket, pin, lobby);
        } else {
            lobby.players = lobby.players.filter(member => member.playerId !== player.playerId);
            lobby.RemoveCharacters(player.playerId);
            if (lobby.currentRound) {
                lobby.currentRound.RemovePlayer(player.playerId);
            }
            socket.leave(pin);
            emitPlayers(io, pin, lobby);
            advanceRoundIfReady(io, pin, lobby);
        }

        socket.emit("returnHome", { nickname });
    });

    socket.on("gameStart", (data = {}) => {
        const pin = typeof data.pin === "string" ? data.pin.trim() : "";
        const lobby = lobbies[pin];
        if (!lobby) {
            socket.emit("lobbyError", { message: "El lobby no existe." });
            return;
        }

        const player = findPlayerBySocket(lobby, socket.id);
        if (!player || player.userType !== UserType.HOST) {
            socket.emit("lobbyError", { message: "Solo el host puede iniciar la partida." });
            return;
        }
        if (lobby.status !== "lobby") {
            socket.emit("lobbyError", { message: "La partida ya está en curso." });
            return;
        }
        if (lobby.players.length < 2) {
            socket.emit("lobbyError", { message: "Necesitas más jugadores para empezar." });
            return;
        }
        if (!lobby.players.every(member => member.connected)) {
            socket.emit("lobbyError", { message: "Espera a que todos los jugadores estén conectados." });
            return;
        }

        lobby.ResetGame();
        io.to(pin).emit("registerCharacters", { pin });
    });

    socket.on("playerIsReady", (data = {}) => {
        const pin = typeof data.pin === "string" ? data.pin.trim() : "";
        const lobby = lobbies[pin];
        if (!lobby) {
            socket.emit("lobbyError", { message: "El lobby no existe." });
            return;
        }

        const player = findPlayerBySocket(lobby, socket.id);
        if (!player) {
            socket.emit("lobbyError", { message: "No formas parte de este lobby." });
            return;
        }
        if (lobby.status !== "registering") {
            socket.emit("lobbyError", { message: "El lobby no está registrando personajes." });
            return;
        }

        if (typeof data.ready !== "boolean") {
            socket.emit("lobbyError", { message: "El estado de preparación no es válido." });
            return;
        }

        if (data.ready === true) {
            if (!Array.isArray(data.characters)) {
                socket.emit("lobbyError", { message: "La lista de personajes no es válida." });
                return;
            }
            if (data.characters.length > 100) {
                socket.emit("lobbyError", { message: "Puedes registrar hasta 100 personajes." });
                return;
            }

            const characters = data.characters
                .filter(character => typeof character === "string")
                .map(character => character.trim())
                .filter(Boolean);

            if (characters.length === 0) {
                socket.emit("lobbyError", { message: "Registra al menos un personaje." });
                return;
            }
            lobby.AddCharacters(player.playerId, characters);
        } else {
            lobby.RemoveCharacters(player.playerId);
        }

        if (!lobby.AreAllPlayersReady()) {
            return;
        }

        const result = lobby.StartGame();
        if (result.message) {
            returnLobbyWithError(io, pin, lobby, result.message);
            return;
        }

        beginNextRound(io, pin, lobby, 1);
    });

    socket.on("guess", (data = {}) => {
        const pin = typeof data.pin === "string" ? data.pin.trim() : "";
        const lobby = lobbies[pin];
        if (!lobby || lobby.status !== "playing" || !lobby.currentRound) {
            socket.emit("lobbyError", { message: "No hay una ronda activa en este lobby." });
            return;
        }

        const player = findPlayerBySocket(lobby, socket.id);
        if (!player || !Object.prototype.hasOwnProperty.call(lobby.currentRound.guesses, player.playerId)) {
            socket.emit("lobbyError", { message: "No formas parte de esta ronda." });
            return;
        }

        lobby.currentRound.PlayerGuessed(player.playerId);
        advanceRoundIfReady(io, pin, lobby);
    });

    socket.on("leaveGame", (data = {}) => {
        const pin = typeof data.pin === "string" ? data.pin.trim() : "";
        const lobby = lobbies[pin];
        const player = lobby && findPlayerBySocket(lobby, socket.id);

        if (!lobby || !player) {
            socket.disconnect(true);
            return;
        }

        if (player.userType === UserType.HOST) {
            closeLobby(io, socket, pin, lobby);
        } else {
            lobby.players = lobby.players.filter(member => member.playerId !== player.playerId);
            lobby.RemoveCharacters(player.playerId);
            if (lobby.currentRound) {
                lobby.currentRound.RemovePlayer(player.playerId);
            }
            emitPlayers(io, pin, lobby);
            advanceRoundIfReady(io, pin, lobby);
        }

        socket.leave(pin);
        socket.disconnect(true);
    });

    socket.on("resumeSession", (data = {}) => {
        const playerId = typeof data.playerId === "string" ? data.playerId : "";
        if (!playerId) {
            socket.emit("sessionNotFound");
            return;
        }

        for (const [pin, lobby] of Object.entries(lobbies)) {
            const player = lobby.players.find(member => member.playerId === playerId);
            if (!player) {
                continue;
            }

            const previousSocketId = player.socketId;
            player.socketId = socket.id;
            player.connected = true;
            socket.join(pin);

            if (previousSocketId && previousSocketId !== socket.id) {
                const previousSocket = io.sockets.sockets.get(previousSocketId);
                if (previousSocket) {
                    previousSocket.disconnect(true);
                }
            }

            socket.emit("sessionResumed", {
                pin,
                nickname: player.nickname,
                playerId,
                userType: player.userType,
                players: playersForClient(lobby)
            });
            emitPlayers(io, pin, lobby);

            if (lobby.status === "registering") {
                socket.emit("registerCharacters", { pin });
            } else if (lobby.status === "playing" && lobby.currentRound) {
                const advanced = advanceRoundIfReady(io, pin, lobby);
                if (!advanced) {
                    emitRoundToPlayer(io, pin, lobby, player);
                }
            }
            return;
        }

        socket.emit("sessionNotFound");
    });
}

module.exports = { registerSocketEvents };
