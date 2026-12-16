import { bindCharactersEvents, CharactersView } from "./views/characters.js";
import { bindGameEvents, GameView } from "./views/game.js";
import { HomeView, bindHomeEvents } from "./views/home.js";
import { LobbyView, bindLobbyEvents } from "./views/lobby.js";

const app = document.getElementById("app");

export function navigate(view) {
    switch (view.name) {
        case "home":
            app.innerHTML = HomeView();
            bindHomeEvents(view.nickname);
            break;

        case "lobby":
            app.innerHTML = LobbyView();
            bindLobbyEvents(view.userType, view.pin, view.nickname);
            break;

        case "characters":
            app.innerHTML = CharactersView();
            bindCharactersEvents(view.pin);
            break;

        case "game":
            app.innerHTML = GameView();
            bindGameEvents(
                view.assignment,
                view.nickname,
                view.pin,
                view.alreadyGuessed,
                view.roundNumber
            );
            break;
    }
}

navigate({ name: "home" });
