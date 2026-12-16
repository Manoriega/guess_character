import { navigate } from "/js/app.js";
import socket from "/js/clientSocket.js";

export function GameView() {
    return (
        '<div class="container">' +
            "<h1>Adivina el Personaje</h1>" +
            '<h2 id="roundNumber"></h2>' +
            '<h3 id="greetingMessage"></h3>' +
            '<ul id="gamePlayers"></ul>' +
            '<button id="guessButton" type="button" class="btn btn-success">Adiviné</button>' +
            '<button id="exitButton" type="button" class="btn btn-danger">Salir</button>' +
        "</div>"
    );
}

export function bindGameEvents(assignments, nickname, pin, alreadyGuessed) {
    const playersList = document.getElementById("gamePlayers");
    if (!playersList) {
        return;
    }

    document.getElementById("greetingMessage").textContent =
        "Hola " + (nickname || "") + ". Tu personaje ha sido asignado";

    const guessButton = document.getElementById("guessButton");
    guessButton.disabled = Boolean(alreadyGuessed);
    if (alreadyGuessed) {
        guessButton.textContent = "Ya adivinaste";
    }

    document.getElementById("exitButton").addEventListener("click", () => {
        if (window.confirm("¿Estás seguro de querer salir?")) {
            socket.emit("leaveGame", { pin });
            navigate({ name: "home", nickname });
        }
    });

    guessButton.addEventListener("click", () => {
        if (window.confirm("¿Seguro que adivinaste tu personaje?")) {
            socket.emit("guess", { pin });
            guessButton.disabled = true;
        }
    });

    for (const player of Object.values(assignments || {})) {
        const item = document.createElement("li");
        item.textContent = "El jugador " + player.nickname + " es " + player.character;
        playersList.appendChild(item);
    }
}
