import socket from "/js/clientSocket.js";

export function HomeView() {
    return (
        '<div class="home">' +
            "<h1>Adivina el Personaje</h1>" +
            '<div class="form-group">' +
                '<label for="nickname">Nickname</label>' +
                '<input type="text" class="form-control" name="nickname" id="nickname" aria-describedby="helpNickname" placeholder="Nickname" value="">' +
                '<small id="helpNickname" class="form-text text-muted">Escribe tu nickname</small>' +
            "</div>" +
            '<button type="button" id="createLobby" class="btn btn-primary">Crear Lobby</button>' +
            "<hr>" +
            '<div class="form-group">' +
                '<label for="pin">Lobby</label>' +
                '<input type="text" class="form-control" name="pin" id="pin" aria-describedby="helpPIN" placeholder="PIN">' +
                '<small id="helpPIN" class="form-text text-muted">Escribe el PIN</small>' +
            "</div>" +
            '<button type="button" id="joinLobby" class="btn btn-primary">Unirse</button>' +
        "</div>"
    );
}

export function bindHomeEvents(previousNickname) {
    const nicknameInput = document.getElementById("nickname");
    nicknameInput.value = previousNickname || "";

    document.getElementById("createLobby").addEventListener("click", () => {
        const nickname = nicknameInput.value.trim();
        if (!nickname) {
            window.alert("Falta escribir tu nickname");
            return;
        }
        socket.emit("createLobby", { nickname });
    });

    document.getElementById("joinLobby").addEventListener("click", () => {
        const nickname = nicknameInput.value.trim();
        if (!nickname) {
            window.alert("Falta escribir tu nickname");
            return;
        }

        const pin = document.getElementById("pin").value.trim();
        if (!pin) {
            window.alert("Falta escribir un PIN");
            return;
        }

        socket.emit("joinLobby", { nickname, pin });
    });
}
