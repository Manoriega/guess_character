const supportedLanguages = ["en", "es"];

function getLanguage() {
    const savedLanguage = localStorage.getItem("lang");
    if (supportedLanguages.includes(savedLanguage)) {
        return savedLanguage;
    }

    const browserLanguage = (navigator.language || "en")
        .split("-")[0]
        .toLowerCase();

    return supportedLanguages.includes(browserLanguage)
        ? browserLanguage
        : "en";
}

const dictionary = {
    character: {
        es: "Personaje",
        en: "Character"
    },
    characterName: {
        es: "Nombre del personaje",
        en: "Character name"
    },
    registerCharacters: {
        es: "Registra tus personajes",
        en: "Register your characters"
    },
    addCharacter: {
        es: "Agregar otro personaje",
        en: "Add another character"
    },
    ready: {
        es: "Listo",
        en: "Ready"
    },
    notReady: {
        es: "No estoy listo",
        en: "Not ready"
    },
    characterLimit: {
        es: "Puedes registrar hasta 100 personajes.",
        en: "You can register up to 100 characters."
    },
    missingCharacterName: {
        es: "Falta escribir algún nombre de personaje",
        en: "Enter a character name."
    },
    guessCharacter: {
        es: "Adivina el personaje",
        en: "Guess the character"
    },
    round: {
        es: "Ronda",
        en: "Round"
    },
    guess: {
        es: "Adiviné",
        en: "I guessed it"
    },
    exit: {
        es: "Salir",
        en: "Exit"
    },
    hello: {
        es: "Hola",
        en: "Hello"
    },
    characterAssigned: {
        es: "Tu personaje ha sido asignado",
        en: "Your character has been assigned"
    },
    alreadyGuessed: {
        es: "Ya adivinaste",
        en: "Already guessed"
    },
    exitConfirmation: {
        es: "¿Estás seguro de querer salir?",
        en: "Are you sure you want to exit?"
    },
    guessConfirmation: {
        es: "¿Seguro que adivinaste tu personaje?",
        en: "Are you sure you guessed your character?"
    },
    thePlayer: {
        es: "El jugador",
        en: "The player"
    },
    is: {
        es: "es",
        en: "is"
    },
    nickname: {
        es: "Nickname",
        en: "Nickname"
    },
    writeNickname: {
        es: "Escribe tu nickname",
        en: "Enter your nickname"
    },
    createLobby: {
        es: "Crear lobby",
        en: "Create lobby"
    },
    lobby: {
        es: "Lobby",
        en: "Lobby"
    },
    pin: {
        es: "PIN",
        en: "PIN"
    },
    writePIN: {
        es: "Escribe el PIN",
        en: "Enter the PIN"
    },
    join: {
        es: "Unirse",
        en: "Join"
    },
    missingNickname: {
        es: "Falta escribir tu nickname",
        en: "Enter your nickname."
    },
    missingPIN: {
        es: "Falta escribir un PIN",
        en: "Enter a PIN."
    },
    players: {
        es: "Jugadores",
        en: "Players"
    },
    startGame: {
        es: "Iniciar juego",
        en: "Start game"
    },
    waitingHost: {
        es: "Esperando al host para iniciar el juego",
        en: "Waiting for the host to start the game"
    },
    exitLobby: {
        es: "Salir del lobby",
        en: "Leave lobby"
    },
    needMorePlayers: {
        es: "Necesitas más jugadores para empezar.",
        en: "You need more players to start."
    },
    disconnected: {
        es: "desconectado",
        en: "disconnected"
    }
};

export function i18n(key) {
    const language = getLanguage();
    const translations = dictionary[key];
    return translations?.[language] ?? translations?.en ?? key;
}
