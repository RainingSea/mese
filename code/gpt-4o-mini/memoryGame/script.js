const cardsArray = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
let cardValues = [...cardsArray, ...cardsArray];
let firstCard, secondCard;
let lockBoard = false;
let matchedPairs = 0;
let moves = 0;
let timer;
let timeElapsed = 0;

document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById('grid');
    const scoreDisplay = document.querySelector('#score span');
    const timerDisplay = document.querySelector('#timer span');

    function createBoard() {
        shuffleCards(cardValues);
        cardValues.forEach(value => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.setAttribute('data-value', value);
            card.addEventListener('click', flipCard);
            grid.appendChild(card);
        });
        startTimer();
    }

    function shuffleCards(array) {
        array.sort(() => 0.5 - Math.random());
    }

    function flipCard() {
        if (lockBoard || this.classList.contains('face-up')) return;
        this.classList.add('face-up');
        this.textContent = this.getAttribute('data-value');
        
        if (!firstCard) {
            firstCard = this;
            return;
        }
        secondCard = this;
        lockBoard = true;
        checkForMatch();
    }

    function checkForMatch() {
        moves++;
        if (firstCard.dataset.value === secondCard.dataset.value) {
            matchedPairs++;
            resetBoard();
            if (matchedPairs === cardsArray.length) {
                clearInterval(timer);
                alert(`You won! Time: ${timeElapsed} seconds, Moves: ${moves}`);
                scoreDisplay.textContent = moves;
            }
        } else {
            setTimeout(() => {
                firstCard.classList.remove('face-up');
                secondCard.classList.remove('face-up');
                firstCard.textContent = '';
                secondCard.textContent = '';
                resetBoard();
            }, 1000);
        }
    }

    function resetBoard() {
        [firstCard, secondCard] = [null, null];
        lockBoard = false;
    }

    function startTimer() {
        timeElapsed = 0;
        timer = setInterval(() => {
            timeElapsed++;
            timerDisplay.textContent = timeElapsed;
        }, 1000);
    }

    document.getElementById('restart-button').addEventListener('click', () => {
        grid.innerHTML = '';
        matchedPairs = 0;
        moves = 0;
        resetBoard();
        clearInterval(timer);
        createBoard();
    });

    createBoard();
});