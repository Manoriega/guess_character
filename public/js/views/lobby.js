import socket from "/js/clientSocket.js";
import DeleteUserId from "/js/cookies.js";

const UserType = {
    HOST: 1,
    CLIENT: 2
};

export function LobbyView() {
    return (
        "<div>" +
        "<h2>Lobby</h2>" +
        '<h3 id="greetingMessage"></h3>' +
        '<h4 id="pinMessage"></h4>' +
        "<label>Jugadores</label>" +
        '<ul id="players"></ul>' +
        '<button id="startGame" type="button" class="btn btn-primary">Iniciar juego</button>' +
        '<div id="clientMessage" class="container"><b>Esperando Host para iniciar el juego</b></div>' +
        '<button id="leaveLobby" type="button" class="btn btn-danger">Salir del lobby</button>' +
        "</div>"
    );
}

export function bindLobbyEvents(userType, pin, nickname) {
    document.getElementById("greetingMessage").textContent = "Hola " + (nickname || "");
    document.getElementById("pinMessage").textContent = "PIN " + (pin || "");

    const startButton = document.getElementById("startGame");
    const leaveButton = document.getElementById("leaveLobby");
    const clientMessage = document.getElementById("clientMessage");
    startButton.style.visibility = "hidden";
    clientMessage.style.visibility = "hidden";

    leaveButton.addEventListener("click", () => {
        let playerId = GetUserId();
        DeleteUserId();

        socket.emit("leaveLobby", { playerId });
    })

    if (userType === UserType.HOST) {
        startButton.style.visibility = "visible";
        startButton.addEventListener("click", () => {
            const playersCount = document.getElementById("players").getElementsByTagName("li").length;
            if (playersCount < 2) {
                window.alert("Necesitas más jugadores para empezar.");
                return;
            }
            socket.emit("gameStart", { pin });
        });
    } else {
        clientMessage.style.visibility = "visible";
    }
}

export function updatePlayers(players) {
    const playersList = document.getElementById("players");
    if (!playersList) {
        return;
    }

    playersList.innerHTML = "";
    players.forEach(player => {
        const item = document.createElement("li");
        item.textContent = player.nickname +
            (player.connected === false ? " (desconectado)" : "");
        playersList.appendChild(item);
    });
}
