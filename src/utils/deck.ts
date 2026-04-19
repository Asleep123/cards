import { allSuits, type Card } from "../types/cards"

export function generateDeck(shuffle = true): Card[] {
	const deck = allSuits.flatMap((suit) =>
		[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((value) => ({
			suit,
			value
		}))
	)

	if (shuffle) shuffleDeck(deck)
	return deck
}

export function shuffleDeck(deck: Card[]) {
	// Thanks stack overflow
	let currentIndex = deck.length

	while (currentIndex > 0) {
		const randomIndex = Math.floor(Math.random() * currentIndex)

		currentIndex--

		;[deck[currentIndex], deck[randomIndex]] = [
			deck[randomIndex],
			deck[currentIndex]
		]
	}
}
