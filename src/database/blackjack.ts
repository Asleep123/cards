import type { Prisma } from "@prisma/client"
import { GameStatus, GameType } from "../../generated/prisma/enums"
import type { Card } from "../types/cards"
import { generateDeck } from "../utils/deck"
import { findValue } from "../views/blackjack"
import { prisma } from "."

export async function blackjackDrawCard(
	gameId: string,
	deck: Card[],
	amount = 1
) {
	if (deck.length < amount) {
		throw new Error(
			"Someone managed to run out of cards in Blackjack call the news office"
		)
	}

	const drawn: Card[] = []
	for (let i = 0; i < amount; i++) {
		const card = deck.pop()
		if (!card) {
			throw new Error(
				"Someone managed to run out of cards in Blackjack call the news office"
			)
		}
		drawn.push(card)
	}

	await prisma.blackjackGame.update({
		where: {
			gameId: gameId
		},
		data: {
			deck: deck as unknown as Prisma.InputJsonValue[]
		}
	})
	return drawn
}

export async function getBlackjackGame(gameId: string) {
	return await prisma.blackjackGame.findFirstOrThrow({
		where: {
			gameId
		},
		include: {
			game: {
				select: {
					players: true
				}
			}
		}
	})
}

export async function createBlackjackGame(userId: string) {
	const deck = generateDeck()
	const dealerHand = [deck.pop()!, deck.pop()!]
	const dealerValue = findValue(dealerHand).value
	const playerHand = [deck.pop()!, deck.pop()!]
	const playerValue = findValue(playerHand).value
	const dealtBlackjack = dealerValue === 21 || playerValue === 21
	return await prisma.$transaction(async (tx) => {
		await tx.user.upsert({
			where: {
				id: userId
			},
			create: {
				id: userId
			},
			update: {}
		})

		return await tx.game.create({
			data: {
				players: {
					create: [
						{
							userId,
							hand: playerHand as unknown as Prisma.InputJsonValue[]
						}
					]
				},
				type: GameType.BLACKJACK,
				status: dealtBlackjack ? GameStatus.FINISHED : GameStatus.ACTIVE,
				results: dealtBlackjack
					? {
							create: {
								userId,
								score: playerValue,
								won: playerValue > dealerValue,
								tie: playerValue === dealerValue // Fun fact: this has a 0.22% chance of happening
							}
						}
					: {},
				blackjack: {
					create: {
						dealerHand: dealerHand as unknown as Prisma.InputJsonValue[],
						deck: generateDeck() as unknown as Prisma.InputJsonValue[],
						currentTurn: userId
					}
				}
			},
			include: {
				blackjack: true,
				players: true
			}
		})
	})
}

export async function endBlackjackTurn(gameId: string) {
	return await prisma.blackjackGame.update({
		where: {
			gameId
		},
		data: {
			currentTurn: "0"
		}
	})
}

export async function endBlackjackGame(
	gameId: string,
	userId: string,
	playerValue: number,
	dealerValue: number
) {
	return await prisma.blackjackGame.update({
		where: {
			gameId
		},
		data: {
			game: {
				update: {
					status: GameStatus.FINISHED,
					results: {
						create: [
							{
								userId,
								won: playerValue > dealerValue && playerValue <= 21,
								tie: playerValue === dealerValue,
								score: playerValue
							}
						]
					}
				}
			}
		}
	})
}

export async function appendCardToDealerHand(
	gameId: string,
	card: Card,
	hand: Card[]
) {
	return await prisma.blackjackGame.update({
		where: {
			gameId
		},
		data: {
			dealerHand: [...hand, card] as unknown as Prisma.InputJsonValue[]
		}
	})
}
