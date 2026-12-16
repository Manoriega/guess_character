import { updatePlayers } from "/js/views/lobby.js";
import { navigate } from "/js/app.js";
import { RegisterId, GetUserId, DeleteUserId } from "./cookies.js";

const socket = io();
let MyUser = null;
let playerId = GetUserId();

socket.on("connect", () => {
    if (playerId) {
        socket.emit("resumeSession", { playerId });
    }
});

socket.on("lobbyCreated", data => {
    playerId = data.playerId;
    RegisterId(playerId);
    MyUser = { nickname: data.nickname, userType: data.userType };
    navigate({
        name: "lobby",
        pin: data.pin,
        nickname: data.nickname,
        userType: data.userType
    });
});

socket.on("lobbyJoined", data => {
    playerId = data.playerId;
    RegisterId(playerId);
    MyUser = { nickname: data.nickname, userType: data.userType };
    navigate({
        name: "lobby",
        pin: data.pin,
        nickname: data.nickname,
        userType: data.userType
    });
});

socket.on("sessionResumed", data => {
    playerId = data.playerId;
    RegisterId(playerId);
    MyUser = { nickname: data.nickname, userType: data.userType };

    navigate({
        name: "lobby",
        pin: data.pin,
        nickname: data.nickname,
        userType: data.userType
    });
    updatePlayers(data.players);
});

socket.on("returnHome", data => {
    playerId = null;
    MyUser = null;
    DeleteUserId();
    navigate({
        name: "home",
        nickname: data.nickname
    });
});

socket.on("sessionNotFound", () => {
    playerId = null;
});

socket.on("lobbyError", data => {
    window.alert(data.message);
    const pinInput = document.getElementById("pin");
    if (pinInput) {
        pinInput.value = "";
    }

    if (data.navigate && MyUser) {
        navigate({
            name: data.navigate.name,
            pin: data.navigate.pin,
            nickname: MyUser.nickname,
            userType: MyUser.userType
        });

        if (data.navigate.name === "lobby") {
            updatePlayers(data.players || []);
        }
    }
});

socket.on("lobbyClosed", () => {
    window.alert("El host cerró el lobby.");
    MyUser = null;
    playerId = null;
    DeleteUserId();
    navigate({ name: "home" });
});

socket.on("playersUpdated", data => {
    updatePlayers(data.players);
});

socket.on("registerCharacters", data => {
    navigate({
        name: "characters",
        pin: data.pin
    });
});

socket.on("roundStart", data => {
    const { pin, roundInfo } = data;
    navigate({
        name: "game",
        roundNumber: roundInfo.roundNum,
        pin,
        nickname: data.nickname,
        assignment: roundInfo.assignment,
        alreadyGuessed: data.alreadyGuessed
    });
});

export default socket;
