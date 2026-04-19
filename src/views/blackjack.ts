import {
	Button,
	type ButtonInteraction,
	ButtonStyle,
	type ComponentData,
	Container,
	Row,
	Section,
	Separator,
	TextDisplay,
	Thumbnail,
	type User
} from "@buape/carbon"
import { GameStatus } from "../../generated/prisma/client"
import { Colors, defaultAvatarUrl } from "../config"
import {
	appendCardToDealerHand,
	blackjackDrawCard,
	endBlackjackGame,
	endBlackjackTurn,
	getBlackjackGame
} from "../database/blackjack"
import { appendCardToHand } from "../database/player"
import { type Card, Suit } from "../types/cards"
import { findUnicodeCardEmojisBulk } from "../utils/emojis"

export const generateBlackjackView = (
	dealerHand: Card[],
	playerHand: Card[],
	turn: string,
	status: GameStatus,
	gameId: string,
	userId: string,
	user: User
) => {
	return [
		new BlackjackGameContainer({
			dealerHand: dealerHand as unknown as Card[],
			playerHand: playerHand as unknown as Card[],
			turn: turn,
			status,
			gameId: gameId,
			userId: userId,
			user
		})
	]
}

export const findValue = (hand: Card[]) => {
	let soft = false

	const value = hand.reduce((acc, card) => {
		if (card.value > 10 && card.value < 14) {
			return acc + 10
		}

		if (card.value === 14) {
			if (acc + card.value > 21) {
				return acc + 1
			}
			soft = true
			return acc + 11
		}

		return acc + card.value
	}, 0)

	return {
		value,
		soft
	}
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export class BlackjackGameContainer extends Container {
	accentColor: string

	constructor({
		dealerHand,
		playerHand,
		turn,
		status,
		gameId,
		userId,
		user
	}: {
		dealerHand: Card[]
		playerHand: Card[]
		turn: string
		status: GameStatus
		gameId: string
		userId: string
		user: User
	}) {
		super()

		const { value: dealerValue } = findValue(dealerHand)
		const { value: playerValue, soft: playerSoft } = findValue(playerHand)
		const revealDealer = turn === "0" || status === GameStatus.FINISHED
		this.components = [
			new Section(
				[new TextDisplay(`## Blackjack Game - ${user.username} vs Dealer`)],
				new Thumbnail(user.getAvatarUrl() ?? defaultAvatarUrl)
			),
			new Separator(),
			new TextDisplay(
				`### Dealer Hand - ${revealDealer ? (dealerValue === 21 ? "Blackjack" : dealerValue) : "XX"} ${revealDealer ? findUnicodeCardEmojisBulk(dealerHand) : findUnicodeCardEmojisBulk([dealerHand[0], { suit: Suit.SPECIAL, value: 0 }])}`
			),
			new TextDisplay(
				`### Your Hand - ${playerSoft && playerValue !== 21 ? "Soft " : ""}${playerValue === 21 ? "Blackjack" : playerValue} ${findUnicodeCardEmojisBulk(playerHand)}`
			)
		]
		if (status === GameStatus.FINISHED) {
			this.components.push(
				new TextDisplay(
					`### Result - ${playerValue > 21 ? "BUST" : dealerValue > 21 ? "DEALER BUST" : dealerValue === playerValue ? "PUSH" : dealerValue > playerValue ? "LOST" : "WON"}`
				)
			)
		}
		this.components.push(
			new Row([
				new BlackjackHitButton(gameId, userId, turn, status),
				new BlackjackStandButton(gameId, userId, turn, status)
			])
		)
		this.components.push(new TextDisplay(`-# ID: ${gameId}`))
		this.accentColor =
			((playerValue > dealerValue && playerValue <= 21) || dealerValue > 21) &&
			status === GameStatus.FINISHED
				? Colors.WIN
				: playerValue === dealerValue && status === GameStatus.FINISHED
					? Colors.TIE
					: status === GameStatus.FINISHED
						? Colors.LOSE
						: Colors.NEUTRAL
	}
}

class BlackjackHitButton extends Button {
	label = "Hit"
	customId: string
	style = ButtonStyle.Primary
	disabled: boolean

	constructor(
		gameId: string,
		userId: string,
		turn: string,
		status: GameStatus
	) {
		super()
		this.customId = `bj-hit:gameId=${gameId};userId=${userId}`
		this.disabled = turn !== userId || status === GameStatus.FINISHED
	}

	async run(interaction: ButtonInteraction, data: ComponentData) {
		if (
			!interaction.user ||
			!data.gameId ||
			!data.userId ||
			typeof data.gameId !== "string" ||
			typeof data.userId !== "string"
		)
			return
		if (interaction.user.id !== data.userId) {
			return await interaction.reply({
				content: "This is not your game!",
				ephemeral: true
			})
		}

		const game = await getBlackjackGame(data.gameId)
		if (game.currentTurn !== interaction.user.id) return // Player should never be able to hit if it isn't their turn but this is a safeguard

		const [cardDrawn] = await blackjackDrawCard(
			data.gameId,
			game.deck as unknown as Card[]
		)

		const player = await appendCardToHand(data.gameId, data.userId, cardDrawn)
		const value = findValue(player.hand as unknown as Card[]).value

		if (value > 21) {
			await endBlackjackGame(
				data.gameId,
				data.userId,
				value,
				findValue(game.dealerHand as unknown as Card[]).value
			)
			return await interaction.update({
				components: generateBlackjackView(
					game.dealerHand as unknown as Card[],
					player.hand as unknown as Card[],
					interaction.user.id,
					GameStatus.FINISHED,
					data.gameId,
					data.userId,
					interaction.user
				)
			})
		}

		if (value === 21) {
			await endBlackjackGame(
				data.gameId,
				data.userId,
				value,
				findValue(game.dealerHand as unknown as Card[]).value
			)
			return await interaction.update({
				components: generateBlackjackView(
					game.dealerHand as unknown as Card[],
					player.hand as unknown as Card[],
					interaction.user.id,
					GameStatus.FINISHED,
					data.gameId,
					data.userId,
					interaction.user
				)
			})
		}

		await interaction.update({
			components: generateBlackjackView(
				game.dealerHand as unknown as Card[],
				player.hand as unknown as Card[],
				interaction.user.id,
				GameStatus.ACTIVE,
				data.gameId,
				data.userId,
				interaction.user
			)
		})
	}
}

class BlackjackStandButton extends Button {
	label = "Stand"
	customId: string
	style = ButtonStyle.Secondary
	disabled: boolean

	constructor(
		gameId: string,
		userId: string,
		turn: string,
		status: GameStatus
	) {
		super()
		this.customId = `bj-stand:gameId=${gameId};userId=${userId}`
		this.disabled = turn !== userId || status === GameStatus.FINISHED
	}

	async run(interaction: ButtonInteraction, data: ComponentData) {
		if (
			!interaction.user ||
			!data.gameId ||
			!data.userId ||
			typeof data.gameId !== "string" ||
			typeof data.userId !== "string"
		)
			return
		if (interaction.user.id !== data.userId) {
			return await interaction.reply({
				content: "This is not your game!",
				ephemeral: true
			})
		}

		const game = await getBlackjackGame(data.gameId)
		if (game.currentTurn !== interaction.user.id) return

		await endBlackjackTurn(data.gameId)

		await interaction.update({
			components: generateBlackjackView(
				game.dealerHand as unknown as Card[],
				game.game.players[0].hand as unknown as Card[],
				"0",
				GameStatus.ACTIVE,
				data.gameId,
				data.userId,
				interaction.user
			)
		})

		// Begin dealer turn

		let dealer = findValue(game.dealerHand as unknown as Card[])
		let dealerHand = game.dealerHand
		const player = findValue(game.game.players[0].hand as unknown as Card[])
		while ((dealer.value < 17 && dealer.soft) || dealer.value < player.value) {
			await wait(1000)
			const [cardDrawn] = await blackjackDrawCard(
				data.gameId,
				game.deck as unknown as Card[]
			)
			const newGame = await appendCardToDealerHand(
				data.gameId,
				cardDrawn,
				dealerHand as unknown as Card[]
			)
			dealerHand = newGame.dealerHand
			dealer = findValue(dealerHand as unknown as Card[])
			if (dealer.value > 21) break
			await interaction.message?.edit({
				components: generateBlackjackView(
					dealerHand as unknown as Card[],
					game.game.players[0].hand as unknown as Card[],
					"0",
					GameStatus.ACTIVE,
					data.gameId,
					data.userId,
					interaction.user
				)
			})
		}

		await endBlackjackGame(data.gameId, data.userId, player.value, dealer.value)

		await interaction.message?.edit({
			components: generateBlackjackView(
				dealerHand as unknown as Card[],
				game.game.players[0].hand as unknown as Card[],
				"0",
				GameStatus.FINISHED,
				data.gameId,
				data.userId,
				interaction.user
			)
		})
	}
}
