// Empty lists to hold each player's cards and the pile in the middle
var firstPlayer = [];
var secondPlayer = [];
var playedCards = [];

// Global variables
var number1;
var number2;
var suit1;
var suit2;
var isWarInProgress = false;

// Load card flip sound once
var cardSound = new Audio("card.mp3");
cardSound.preload = "none";

function playCardSound() {
  try {
    cardSound.pause();
    if (cardSound.readyState >= 2) {
      cardSound.currentTime = 0;
    }
    cardSound.play().catch(function() {});
  } catch (e) {}
}


// Grab the spots on the webpage where we'll show numbers, cards, and messages
var $player1Count = $("#player1Count");
var $player2Count = $("#player2Count");
var $firstPlayerNumber = $("#firstPlayerNumber");
var $secondPlayerNumber = $("#secondPlayerNumber");
var $firstPlayerSuit = $("#firstPlayerSuit");
var $secondPlayerSuit = $("#secondPlayerSuit");
var $winner = $("#winner");
var $draw = $("#draw");

// Start with an empty deck
var cards = [];

// Make a full 52-card deck (1 to 13 across 4 suits)
for (var i = 1; i < 14; i++) {
  for (var k = 1; k < 5; k++) {
    cards.push([i, k]);
  }
}

// Mix up the deck randomly
cards.shuffle = function() {
  var input = this;
  for (var i = cards.length - 1; i >= 0; i--) {
    var randomIndex = Math.floor(Math.random() * (i + 1));

    var itemAtIndex = cards[randomIndex][0];
    var itemAtSecond = cards[randomIndex][1];

    input[randomIndex][0] = input[i][0];
    input[randomIndex][1] = input[i][1];
    input[i][0] = itemAtIndex;
    input[i][1] = itemAtSecond;
  }
  return input;
};

// Shuffle the cards and split them evenly
cards.shuffle();
var half = cards.length / 2;
for (var i = 0; i < half; i++) {
  firstPlayer.push(cards[i]);
}
cards.splice(0, half);
secondPlayer = cards;

// Show starting card counts on the screen
$player1Count.html(firstPlayer.length);
$player2Count.html(secondPlayer.length);

// Turns 1, 11, 12, 13 into A, J, Q, K
function formatCardFace(num) {
  if (num === 1) return "A";
  if (num === 11) return "J";
  if (num === 12) return "Q";
  if (num === 13) return "K";
  return num;
}

// Finds the right picture file for a card and turns it into an HTML image
function getCardImage(cardNum, suitNum) {
  var suits = ["", "S", "H", "D", "C"];
  var names = { 1: "A", 11: "J", 12: "Q", 13: "K" };
  var cardName = names[cardNum] || cardNum;

  var filePath = "resources/images/JPEG/" + cardName + suits[suitNum] + ".jpg";
  return "<img src='" + filePath + "' alt='" + cardName + suits[suitNum] + "'>";
}

// Helper function to check if someone ran out of cards and won/lost the whole game
function checkGameOver() {
  if (firstPlayer.length === 0) {
    $winner.html("Player Two Wins the Game!");
    $draw.off("click"); // Stop the draw button from working
    return true;
  }
  if (secondPlayer.length === 0) {
    $winner.html("Player One Wins the Game!");
    $draw.off("click"); // Stop the draw button from working
    return true;
  }
  return false;
}

function assign() {
  // Safety check: stop if either player has 0 cards
  if (checkGameOver()) return;

  // Play the sound ONLY when a card is actually drawn
  cardSound.currentTime = 0;
  cardSound.play().catch(function() {});

  // Clear face-down war cards if they were showing
  $firstPlayerNumber.empty().css("display", "none");
  $secondPlayerNumber.empty().css("display", "none");

  $firstPlayerSuit.css("display", "block");
  $secondPlayerSuit.css("display", "block");

  number1 = firstPlayer[0][0];
  suit1 = firstPlayer[0][1];

  number2 = secondPlayer[0][0];
  suit2 = secondPlayer[0][1];

  $firstPlayerSuit.html(getCardImage(number1, suit1));
  $secondPlayerSuit.html(getCardImage(number2, suit2));

  playedCards.push(firstPlayer[0]);
  playedCards.push(secondPlayer[0]);

  firstPlayer.splice(0, 1);
  secondPlayer.splice(0, 1);

  greater();
}

function greater() {
  if (number1 > number2) {
    $winner.html("Player One Wins");
    firstPlayer.push(...playedCards);
    playedCards = [];
    $player1Count.html(firstPlayer.length);
    $player2Count.html(secondPlayer.length);
    checkGameOver();
  } else if (number2 > number1) {
    $winner.html("Player Two Wins");
    secondPlayer.push(...playedCards);
    playedCards = [];
    $player1Count.html(firstPlayer.length);
    $player2Count.html(secondPlayer.length);
    checkGameOver();
  } else if (number1 == number2) {
    isWarInProgress = true;
    $winner.html("Tie! Get ready for war...");
    // Pause 1.2 seconds so players can see the tied cards before war begins
    window.setTimeout(function() {
      war();
    }, 1200);
  }
}

function war() {
  $winner.html("This means war!");

  // Check if either player doesn't have enough cards for war (needs 3 face-down + 1 face-up = 4 cards)
  if (firstPlayer.length < 4) {
    $winner.html("Player One ran out of cards! Player Two Wins the Game!");
    $player1Count.html(0);
    $draw.off("click");
    isWarInProgress = false;
    return;
  }
  if (secondPlayer.length < 4) {
    $winner.html("Player Two ran out of cards! Player One Wins the Game!");
    $player2Count.html(0);
    $draw.off("click");
    isWarInProgress = false;
    return;
  }

  // Put 3 face-down cards from each player into the middle pile
  for (var i = 0; i < 3; i++) {
    playedCards.push(firstPlayer[0]);
    playedCards.push(secondPlayer[0]);

    firstPlayer.splice(0, 1);
    secondPlayer.splice(0, 1);
  }

  // Update counts so players see their decks shrinking during war
  $player1Count.html(firstPlayer.length);
  $player2Count.html(secondPlayer.length);

  $firstPlayerSuit.css("display", "none");
  $secondPlayerSuit.css("display", "none");

  // Show styled face-down cards so they always appear even without an image file
  var cardBack = "<div style='height:18rem; width:12.5rem; background:#b22222; border:4px solid white; border-radius:8px; margin:auto; box-shadow: 0 4px 8px rgba(0,0,0,0.3);'></div>";
  $firstPlayerNumber.css("display", "block").html(cardBack);
  $secondPlayerNumber.css("display", "block").html(cardBack);

  // Play card sound effects safely (catches errors if audio file is missing)
  cardSound.currentTime = 0;
  cardSound.play().catch(function() {});

  window.setTimeout(function() {
    cardSound.currentTime = 0;
    cardSound.play().catch(function() {});
  }, 1000);

  window.setTimeout(function() {
    cardSound.currentTime = 0;
    cardSound.play().catch(function() {});
  }, 2000);

  // Wait 3 seconds so you can see "This means war!" before flipping the tie-breaker card
  window.setTimeout(function() {
    isWarInProgress = false;
    assign();
  }, 3000);
}

$draw.on("click", function() {
  if (!isWarInProgress) {
    assign();
  }
});

