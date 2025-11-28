import WebSocket from "ws";
import { INIT_GAME, MOVE } from "./message";
import { Games } from "./Game";

export class GameManager {
  private games: Games[];
  private pendingUser: WebSocket | null;
  private users: WebSocket[];
  

  constructor() {
    this.games = [];
    this.pendingUser = null;
    this.users = []
  }
  addUser(socket: WebSocket) {
    this.users.push(socket);
  }
  removeUser(socket: WebSocket) {
    this.users = this.users.filter((user) => user !== socket);
  }

  private addHandler(socket: WebSocket) {
    socket.on("message", (data: string) => {
      const message = JSON.parse(data.toString());

      if (message.type === INIT_GAME) {
        if (this.pendingUser) {
          const game = new Games(this.pendingUser, socket);
          this.games.push(game);
          this.pendingUser = null;
        } else {
          this.pendingUser = socket;
        }
      }
      if (message.type === MOVE) {
        const game = this.games.find(g => g.player1 === socket || g.player2 === socket)
        if (game)
          game.makeMove(socket, message.move);
      }
    });
  }
}
