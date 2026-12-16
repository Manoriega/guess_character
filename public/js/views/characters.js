import socket from "/js/clientSocket.js";

const MAX_CHARACTERS = 100;

export function CharactersView() {
    return (
        '<div class="container">' +
            "<h2>Registra tus personajes</h2>" +
            '<button id="addCharacter" type="button" class="btn btn-primary">Agregar Otro Personaje</button>' +
            '<ul id="charactersList"></ul>' +
            '<div class="d-flex justify-content-end">' +
                '<button id="readyButton" type="button" class="btn btn-success">Listo</button>' +
                '<button id="notReadyButton" type="button" class="btn btn-danger">No estoy listo</button>' +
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
    label.textContent = "Personaje " + (index + 1);

    const input = document.createElement("input");
    input.type = "text";
    input.className = "form-control";
    input.name = "character" + index;
    input.id = "character" + index;
    input.placeholder = "NombrePersonaje";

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
            window.alert("Puedes registrar hasta 100 personajes.");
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
                window.alert("Falta escribir algún nombre de personaje");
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
