import socket from "/js/clientSocket.js";
import { i18n } from "../lang.js";

export function HomeView() {
    return (
        '<div class="home">' +
            "<h1>" + i18n("guessCharacter") + "</h1>" +
            '<div class="form-group">' +
                '<label for="nickname">' + i18n("nickname") + "</label>" +
                '<input type="text" class="form-control" name="nickname" id="nickname" aria-describedby="helpNickname" placeholder="' +
                    i18n("nickname") + '" value="">' +
                '<small id="helpNickname" class="form-text text-muted">' +
                    i18n("writeNickname") +
                "</small>" +
            "</div>" +
            '<button type="button" id="createLobby" class="btn btn-primary">' +
                i18n("createLobby") +
            "</button>" +
            "<hr>" +
            '<div class="form-group">' +
                '<label for="pin">' + i18n("lobby") + "</label>" +
                '<input type="number" class="form-control" name="pin" id="pin" aria-describedby="helpPIN" placeholder="' +
                    i18n("pin") + '">' +
                '<small id="helpPIN" class="form-text text-muted">' +
                    i18n("writePIN") +
                "</small>" +
            "</div>" +
            '<button type="button" id="joinLobby" class="btn btn-primary">' +
                i18n("join") +
            "</button>" +
        "</div>"
    );
}

export function bindHomeEvents(previousNickname) {
    const nicknameInput = document.getElementById("nickname");
    nicknameInput.value = previousNickname || "";

    document.getElementById("createLobby").addEventListener("click", () => {
        const nickname = nicknameInput.value.trim();
        if (!nickname) {
            window.alert(i18n("missingNickname"));
            return;
        }
        socket.emit("createLobby", { nickname });
    });

    document.getElementById("joinLobby").addEventListener("click", () => {
        const nickname = nicknameInput.value.trim();
        if (!nickname) {
            window.alert(i18n("missingNickname"));
            return;
        }

        const pin = document.getElementById("pin").value.trim();
        if (!pin) {
            window.alert(i18n("missingPIN"));
            return;
        }

        socket.emit("joinLobby", { nickname, pin });
    });
}
