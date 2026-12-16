function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

class Player {
    constructor(nickname, socketId, userType, playerId) {
        this.nickname = nickname;
        this.socketId = socketId;
        this.userType = userType;
        this.playerId = playerId;
        this.connected = true;
    }
}

class RoundInfo {
    constructor(roundNum) {
        this.roundNum = roundNum;
        this.assignment = {};
        this.guesses = {};
    }

    AddPlayerInfo(playerId, character, nickname) {
        this.assignment[playerId] = { character, nickname };
        this.guesses[playerId] = false;
    }

    AreAllPlayersDone() {
        const playerIds = Object.keys(this.guesses);
        return playerIds.length > 0 && playerIds.every(playerId => this.guesses[playerId]);
    }

    PlayerGuessed(playerId) {
        if (Object.prototype.hasOwnProperty.call(this.guesses, playerId)) {
            this.guesses[playerId] = true;
        }
    }

    RemovePlayer(playerId) {
        delete this.assignment[playerId];
        delete this.guesses[playerId];
    }
}

class Lobby {
    constructor(players) {
        this.players = players;
        this.characters = {};
        this.cleanCharacters = [];
        this.rounds = [];
        this.currentRound = null;
        this.status = "lobby";
    }

    ResetGame() {
        this.characters = {};
        this.cleanCharacters = [];
        this.rounds = [];
        this.currentRound = null;
        this.status = "registering";
    }

    AddCharacters(playerId, characters) {
        this.characters[playerId] = characters;
    }

    RemoveCharacters(playerId) {
        delete this.characters[playerId];
    }

    AreAllPlayersReady() {
        return this.players.length > 0 && this.players.every(player =>
            player.connected &&
            Object.prototype.hasOwnProperty.call(this.characters, player.playerId)
        );
    }

    RemoveDuplicates() {
        const allCharacters = [];
        const seen = new Set();

        for (const [ownerId, characters] of Object.entries(this.characters)) {
            for (const character of characters) {
                const name = typeof character === "string" ? character.trim() : "";
                const normalizedName = name.toLocaleLowerCase();
                if (!name || seen.has(normalizedName)) {
                    continue;
                }
                seen.add(normalizedName);
                allCharacters.push({ ownerId, char: name });
            }
        }

        return allCharacters;
    }

    GetRoundInfo(roundNumber) {
        if (this.cleanCharacters.length < this.players.length) {
            return { message: "Ya no hay suficientes personajes para jugar" };
        }

        // Assign the most constrained players first. Augmenting paths let an
        // earlier assignment move when that is needed to complete the round.
        const playerOrder = this.players.slice().sort((left, right) => {
            const leftChoices = this.cleanCharacters.filter(item => item.ownerId !== left.playerId).length;
            const rightChoices = this.cleanCharacters.filter(item => item.ownerId !== right.playerId).length;
            return leftChoices - rightChoices;
        });
        const characterToPlayer = new Map();

        function assignCharacter(player, visitedCharacters) {
            const choices = shuffle(
                this.cleanCharacters.filter(item => item.ownerId !== player.playerId)
            );

            for (const character of choices) {
                if (visitedCharacters.has(character)) {
                    continue;
                }
                visitedCharacters.add(character);

                const previousPlayer = characterToPlayer.get(character);
                if (!previousPlayer || assignCharacter.call(this, previousPlayer, visitedCharacters)) {
                    characterToPlayer.set(character, player);
                    return true;
                }
            }
            return false;
        }

        for (const player of playerOrder) {
            if (!assignCharacter.call(this, player, new Set())) {
                return { message: "No se encontró una asignación válida de personajes para esta ronda" };
            }
        }

        const roundInfo = new RoundInfo(roundNumber);
        for (const [character, player] of characterToPlayer.entries()) {
            roundInfo.AddPlayerInfo(player.playerId, character.char, player.nickname);
            const characterIndex = this.cleanCharacters.indexOf(character);
            if (characterIndex !== -1) {
                this.cleanCharacters.splice(characterIndex, 1);
            }
        }

        this.rounds.push(roundInfo);
        return roundInfo;
    }

    StartGame() {
        const cleanCharacters = this.RemoveDuplicates();
        if (cleanCharacters.length < this.players.length) {
            return { message: "Hay demasiados personajes repetidos y no se completa para jugar" };
        }

        this.cleanCharacters = cleanCharacters;
        return { done: true };
    }
}

module.exports = { Lobby, Player };
