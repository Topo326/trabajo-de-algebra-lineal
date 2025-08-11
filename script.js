class TicTacToe {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameMode = null; // 'twoPlayer' o 'computer'
        this.humanSymbol = null; // 'X' u 'O'
        this.gameActive = false;
        this.scores = { X: 0, O: 0 };
        
        this.initializeGame();
    }

    initializeGame() {
        this.showModeModal();
        this.bindEvents();
    }

    showModeModal() {
        document.getElementById('modeModal').classList.remove('hidden');
    }

    showSymbolModal() {
        document.getElementById('modeModal').classList.add('hidden');
        document.getElementById('symbolModal').classList.remove('hidden');
    }

    hideModals() {
        document.getElementById('modeModal').classList.add('hidden');
        document.getElementById('symbolModal').classList.add('hidden');
    }

    bindEvents() {
        // Botones de modo
        document.getElementById('twoPlayerBtn').addEventListener('click', () => {
            this.gameMode = 'twoPlayer';
            this.hideModals();
            this.startGame();
        });

        document.getElementById('computerBtn').addEventListener('click', () => {
            this.gameMode = 'computer';
            this.showSymbolModal();
        });

        // Botones de símbolo
        document.getElementById('chooseXBtn').addEventListener('click', () => {
            this.humanSymbol = 'X';
            this.hideModals();
            this.startGame();
        });

        document.getElementById('chooseOBtn').addEventListener('click', () => {
            this.humanSymbol = 'O';
            this.hideModals();
            this.startGame();
        });

        // Celdas del tablero
        document.querySelectorAll('.cell').forEach(cell => {
            cell.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                this.makeMove(index);
            });
        });

        // Botones de control
        document.getElementById('newGameBtn').addEventListener('click', () => {
            this.resetBoard();
        });

        document.getElementById('resetScoreBtn').addEventListener('click', () => {
            this.resetScores();
        });

        document.getElementById('continueBtn').addEventListener('click', () => {
            this.hideResultModal();
            this.resetBoard();
        });
    }

    startGame() {
        this.gameActive = true;
        this.updateTurnDisplay();
        
        // Si es contra computadora y la computadora empieza
        if (this.gameMode === 'computer' && this.humanSymbol === 'O') {
            setTimeout(() => this.computerMove(), 500);
        }
    }

    makeMove(index) {
        if (!this.gameActive || this.board[index] !== '') return;

        // Verificar que sea el turno del jugador correcto
        if (this.gameMode === 'computer') {
            if (this.currentPlayer !== this.humanSymbol) {
                return; // No es el turno del humano
            }
        }

        this.board[index] = this.currentPlayer;
        this.updateCell(index);
        
        if (this.checkWin()) {
            this.handleWin();
        } else if (this.checkDraw()) {
            this.handleDraw();
        } else {
            this.switchPlayer();
            this.updateTurnDisplay();
            
            // Si es contra computadora y ahora es el turno de la computadora
            if (this.gameMode === 'computer' && this.gameActive && this.currentPlayer !== this.humanSymbol) {
                setTimeout(() => this.computerMove(), 500);
            }
        }
    }

    computerMove() {
        if (!this.gameActive || this.currentPlayer === this.humanSymbol) return;

        let move = this.findBestMove();
        if (move !== null && this.board[move] === '') {
            this.board[move] = this.currentPlayer;
            this.updateCell(move);
            
            if (this.checkWin()) {
                this.handleWin();
            } else if (this.checkDraw()) {
                this.handleDraw();
            } else {
                this.switchPlayer();
                this.updateTurnDisplay();
            }
        }
    }

    findBestMove() {
        // Buscar victoria para la computadora
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = this.getComputerSymbol();
                if (this.checkWinWithoutHighlight()) { // Usar la nueva función
                    this.board[i] = '';
                    return i;
                }
                this.board[i] = '';
            }
        }

        // Bloquear victoria del oponente
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = this.getHumanSymbol();
                if (this.checkWinWithoutHighlight()) { // Usar la nueva función
                    this.board[i] = '';
                    return i;
                }
                this.board[i] = '';
            }
        }

        // Movimientos estratégicos (esquinas, centro, bordes)
        const priorities = [0, 2, 6, 8, 4, 1, 3, 5, 7];
        for (let priority of priorities) {
            if (this.board[priority] === '') {
                return priority;
            }
        }

        return null;
    }

    getComputerSymbol() {
        return this.humanSymbol === 'X' ? 'O' : 'X';
    }

    getHumanSymbol() {
        return this.humanSymbol;
    }

    updateCell(index) {
        const cell = document.querySelector(`[data-index="${index}"]`);
        cell.textContent = this.board[index];
        cell.classList.add(this.board[index].toLowerCase());
    }

    checkWin() {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Filas
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columnas
            [0, 4, 8], [2, 4, 6] // Diagonales
        ];

        for (let pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                // Solo resaltar las celdas ganadoras cuando hay una victoria real
                this.highlightWinningCells(pattern);
                return true;
            }
        }
        return false;
    }

    // Función para verificar victorias sin resaltar celdas (usada para la IA)
    checkWinWithoutHighlight() {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Filas
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columnas
            [0, 4, 8], [2, 4, 6] // Diagonales
        ];

        for (let pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                return true;
            }
        }
        return false;
    }

    highlightWinningCells(pattern) {
        // Limpiar cualquier resaltado previo
        document.querySelectorAll('.cell').forEach(cell => {
            cell.classList.remove('winning');
        });
        
        // Resaltar solo las celdas de la línea ganadora
        pattern.forEach(index => {
            document.querySelector(`[data-index="${index}"]`).classList.add('winning');
        });
    }

    checkDraw() {
        return this.board.every(cell => cell !== '');
    }

    handleWin() {
        this.gameActive = false;
        this.scores[this.currentPlayer]++;
        this.updateScores();
        
        const positions = this.getWinningPositions();
        this.showResult(`¡El jugador ${this.currentPlayer} ganó!`, 
                        `Posiciones: ${positions}`);
    }

    handleDraw() {
        this.gameActive = false;
        this.showResult('¡Es un empate!', 'Ningún jugador pudo ganar');
    }

    getWinningPositions() {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        for (let pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                return pattern.map(index => `(${Math.floor(index/3) + 1},${(index % 3) + 1})`).join(';');
            }
        }
        return '';
    }

    showResult(title, message) {
        document.getElementById('resultTitle').textContent = title;
        document.getElementById('resultMessage').textContent = message;
        document.getElementById('resultModal').classList.remove('hidden');
    }

    hideResultModal() {
        document.getElementById('resultModal').classList.add('hidden');
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
    }

    updateTurnDisplay() {
        const display = document.getElementById('turnDisplay');
        if (this.gameMode === 'computer') {
            const currentSymbol = this.currentPlayer;
            const playerName = currentSymbol === this.humanSymbol ? 'Tu turno' : 'Turno de la computadora';
            display.textContent = `${playerName} (${currentSymbol})`;
        } else {
            display.textContent = `Turno del jugador ${this.currentPlayer}`;
        }
    }

    updateScores() {
        document.getElementById('scoreX').textContent = this.scores.X;
        document.getElementById('scoreO').textContent = this.scores.O;
    }

    resetBoard() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        
        // Limpiar celdas
        document.querySelectorAll('.cell').forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('x', 'o', 'winning');
        });
        
        this.updateTurnDisplay();
        
        // Si es contra computadora y la computadora empieza
        if (this.gameMode === 'computer' && this.humanSymbol === 'O') {
            setTimeout(() => this.computerMove(), 500);
        }
    }

    resetScores() {
        this.scores = { X: 0, O: 0 };
        this.updateScores();
    }
}

// Inicializar el juego cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToe();
}); 