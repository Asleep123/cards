import {
	Button,
	type ButtonInteraction,
	Command,
	type CommandInteraction,
	type ComponentData,
	Container,
	Section,
	TextDisplay
} from "@buape/carbon"
import { createBlackjackGame } from "../database/blackjack"
import type { Card } from "../types/cards"
import { generateBlackjackView } from "../views/blackjack"

export class PlayCommand extends Command {
	name = "play"
	description = "Start a game!"

	async run(interaction: CommandInteraction) {
		if (!interaction.user) return
		await interaction.reply({
			components: [
				new Container([
					new TextDisplay("# Games"),
					new Section(
						[
							new TextDisplay("### Blackjack"),
							new TextDisplay(
								"-# Get as close as possible to 21 without going over."
							)
						],
						new PlayBlackjackButton(interaction.user.id)
					)
				])
			]
		})
	}
}

class PlayBlackjackButton extends Button {
	label = "Play Blackjack"
	customId: string

	constructor(userId: string) {
		super()
		this.customId = `play-bj:userId=${userId}`
	}

	async run(interaction: ButtonInteraction, data: ComponentData) {
		if (!interaction.user) return
		if (interaction.user.id !== data.userId) {
			return await interaction.reply({
				content:
					"You cannot interaction with someone else's play menu! Run /play yourself to play a game.",
				ephemeral: true
			})
		}
		const game = await createBlackjackGame(interaction.user.id)
		await interaction.update({
			components: generateBlackjackView(
				game.blackjack?.dealerHand as unknown as Card[],
				game.players[0].hand as unknown as Card[],
				interaction.user.id,
				game.status,
				game.id,
				interaction.user.id,
				interaction.user
			)
		})
	}
}
