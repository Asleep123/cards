export enum Suit {
	SPADES = "SPADES",
	CLUBS = "CLUBS",
	HEARTS = "HEARTS",
	DIAMONDS = "DIAMONDS",
	SPECIAL = "SPECIAL"
}

export interface Card {
	suit: Suit
	value: number
}

export const allSuits: Suit[] = [
	Suit.SPADES,
	Suit.HEARTS,
	Suit.DIAMONDS,
	Suit.CLUBS
]
