import socket from "/js/clientSocket.js";
import { i18n } from "../lang.js";

const MAX_CHARACTERS = 100;

export function CharactersView() {
    return (
        '<div class="container">' +
            "<h2>" + i18n("registerCharacters") + "</h2>" +
            '<button id="addCharacter" type="button" class="btn btn-primary">' +
                i18n("addCharacter") +
            "</button>" +
            '<ul id="charactersList"></ul>' +
            '<div class="d-flex justify-content-end">' +
                '<button id="readyButton" type="button" class="btn btn-success">' +
                    i18n("ready") +
                "</button>" +
                '<button id="notReadyButton" type="button" class="btn btn-danger">' +
                    i18n("notReady") +
                "</button>" +
            "</div>" +
        "</div>"
    );
}

function createCharacterInput(index) {
    const item = document.createElement("li");
    const group = document.createElement("div");
    group.className = "form-group";

    const label = document.createElement("label");
    label.htmlFor = "character" + index;
    label.textContent = i18n("character") + " " + (index + 1);

    const input = document.createElement("input");
    input.type = "text";
    input.className = "form-control";
    input.name = "character" + index;
    input.id = "character" + index;
    input.placeholder = i18n("characterName");

    group.appendChild(label);
    group.appendChild(input);
    item.appendChild(group);
    return item;
}

export function bindCharactersEvents(pin) {
    const characterList = document.getElementById("charactersList");
    if (!characterList) {
        return;
    }

    characterList.innerHTML = "";
    characterList.appendChild(createCharacterInput(0));
    characterList.appendChild(createCharacterInput(1));

    const addCharacterButton = document.getElementById("addCharacter");
    addCharacterButton.addEventListener("click", () => {
        const count = characterList.getElementsByTagName("li").length;
        if (count >= MAX_CHARACTERS) {
            window.alert(i18n("characterLimit"));
            return;
        }
        characterList.appendChild(createCharacterInput(count));
        addCharacterButton.disabled = count + 1 >= MAX_CHARACTERS;
    });

    const readyButton = document.getElementById("readyButton");
    const notReadyButton = document.getElementById("notReadyButton");
    notReadyButton.style.visibility = "hidden";

    readyButton.addEventListener("click", () => {
        const inputs = characterList.getElementsByTagName("input");
        const characters = [];

        for (const input of inputs) {
            const character = input.value.trim();
            if (!character) {
                window.alert(i18n("missingCharacterName"));
                return;
            }
            characters.push(character);
        }

        for (const input of inputs) {
            input.disabled = true;
        }
        readyButton.style.visibility = "hidden";
        notReadyButton.style.visibility = "visible";
        addCharacterButton.disabled = true;

        socket.emit("playerIsReady", {
            pin,
            ready: true,
            characters
        });
    });

    notReadyButton.addEventListener("click", () => {
        const inputs = characterList.getElementsByTagName("input");
        for (const input of inputs) {
            input.disabled = false;
        }

        addCharacterButton.disabled =
            characterList.getElementsByTagName("li").length >= MAX_CHARACTERS;
        notReadyButton.style.visibility = "hidden";
        readyButton.style.visibility = "visible";
        socket.emit("playerIsReady", { pin, ready: false });
    });
}
