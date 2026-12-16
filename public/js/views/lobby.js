import socket from "/js/clientSocket.js";
import { i18n } from "../lang.js";

const UserType = {
    HOST: 1,
    CLIENT: 2
};

export function LobbyView() {
    return (
        "<div>" +
            "<h2>" + i18n("lobby") + "</h2>" +
            '<h3 id="greetingMessage"></h3>' +
            '<h4 id="pinMessage"></h4>' +
            "<label>" + i18n("players") + "</label>" +
            '<ul id="players"></ul>' +
            '<button id="startGame" type="button" class="btn btn-primary">' +
                i18n("startGame") +
            "</button>" +
            '<div id="clientMessage" class="container"><b>' +
                i18n("waitingHost") +
            "</b></div>" +
            '<button id="leaveLobby" type="button" class="btn btn-danger">' +
                i18n("exitLobby") +
            "</button>" +
        "</div>"
    );
}

export function bindLobbyEvents(userType, pin, nickname) {
    document.getElementById("greetingMessage").textContent =
        i18n("hello") + " " + (nickname || "");
    document.getElementById("pinMessage").textContent =
        i18n("pin") + " " + (pin || "");

    const startButton = document.getElementById("startGame");
    const leaveButton = document.getElementById("leaveLobby");
    const clientMessage = document.getElementById("clientMessage");
    startButton.style.visibility = "hidden";
    clientMessage.style.visibility = "hidden";

    leaveButton.addEventListener("click", () => {
        socket.emit("leaveLobby", { pin });
    });

    if (userType === UserType.HOST) {
        startButton.style.visibility = "visible";
        startButton.addEventListener("click", () => {
            const playersCount = document.getElementById("players").getElementsByTagName("li").length;
            if (playersCount < 2) {
                window.alert(i18n("needMorePlayers"));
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
            (player.connected === false ? " (" + i18n("disconnected") + ")" : "");
        playersList.appendChild(item);
    });
}
