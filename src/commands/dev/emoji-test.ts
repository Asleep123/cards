import {
	Command,
	type CommandInteraction,
	Container,
	TextDisplay
} from "@buape/carbon"
import { generateDeck } from "../../utils/deck"
import {
	findDiscordCardEmojisBulk,
	findUnicodeCardEmojisBulk
} from "../../utils/emojis"

export class EmojiTestCommand extends Command {
	name = "emoji-test"
	description = "Test card emojis"

	async run(interaction: CommandInteraction) {
		const emojis = await findDiscordCardEmojisBulk(
			interaction.client,
			generateDeck(false)
		)
		const shuffledEmojis = await findDiscordCardEmojisBulk(
			interaction.client,
			generateDeck()
		)
		const unicode = await findUnicodeCardEmojisBulk(generateDeck())

		await interaction.reply({
			components: [
				new Container([
					new TextDisplay(emojis),
					new TextDisplay(shuffledEmojis),
					new TextDisplay(unicode)
				])
			]
		})
	}
}
