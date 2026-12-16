import { navigate } from "/js/app.js";
import socket from "/js/clientSocket.js";
import { i18n } from "../lang.js";

export function GameView() {
    return (
        '<div class="container">' +
            "<h1>" + i18n("guessCharacter") + "</h1>" +
            '<h2 id="roundNumber"></h2>' +
            '<h3 id="greetingMessage"></h3>' +
            '<ul id="gamePlayers"></ul>' +
            '<button id="guessButton" type="button" class="btn btn-success">' +
                i18n("guess") +
            "</button>" +
            '<button id="exitButton" type="button" class="btn btn-danger">' +
                i18n("exit") +
            "</button>" +
        "</div>"
    );
}

export function bindGameEvents(assignments, nickname, pin, alreadyGuessed, roundNumber) {
    const playersList = document.getElementById("gamePlayers");
    if (!playersList) {
        return;
    }

    document.getElementById("roundNumber").textContent =
        i18n("round") + " " + roundNumber;
    document.getElementById("greetingMessage").textContent =
        i18n("hello") + " " + (nickname || "") + ". " + i18n("characterAssigned");

    const guessButton = document.getElementById("guessButton");
    guessButton.disabled = Boolean(alreadyGuessed);
    if (alreadyGuessed) {
        guessButton.textContent = i18n("alreadyGuessed");
    }

    document.getElementById("exitButton").addEventListener("click", () => {
        if (window.confirm(i18n("exitConfirmation"))) {
            socket.emit("leaveGame", { pin });
            navigate({ name: "home", nickname });
        }
    });

    guessButton.addEventListener("click", () => {
        if (window.confirm(i18n("guessConfirmation"))) {
            socket.emit("guess", { pin });
            guessButton.disabled = true;
        }
    });

    for (const player of Object.values(assignments || {})) {
        const item = document.createElement("li");
        item.textContent =
            i18n("thePlayer") + " " + player.nickname + " " +
            i18n("is") + " " + player.character;
        playersList.appendChild(item);
    }
}
