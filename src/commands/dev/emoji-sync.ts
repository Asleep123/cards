import { Command, type CommandInteraction } from "@buape/carbon"
import { emojis } from "../../config"

export class EmojiSyncCommand extends Command {
	name = "sync-emojis"
	description = "A developer-only command to sync all app emojis."

	defer = true

	async run(interaction: CommandInteraction) {
		const currentEmojis = await interaction.client.emoji.list()
		const toAdd = emojis.filter(
			(emoji) =>
				!currentEmojis.find((currentEmoji) => currentEmoji.name === emoji.name)
		)
		const toDelete = currentEmojis.filter(
			(currentEmoji) =>
				!emojis.find((emoji) => emoji.name === currentEmoji.name)
		)

		if (toAdd.length > 0 || toDelete.length > 0) {
			toAdd.map(async (emoji) => {
				const response = await fetch(emoji.url)
				const bytes = await response.arrayBuffer()
				const encodedData = Buffer.from(bytes).toString("base64")
				await interaction.client.emoji.create(
					emoji.name,
					`data:image/png;base64,${encodedData}`
				)
			})
			toDelete.map(async (emoji) => {
				if (!emoji.id) return
				await interaction.client.emoji.delete(emoji.id)
			})
			await interaction.reply(
				`Synced, added ${toAdd.length} emoji(s) and deleted ${toDelete.length} emoji(s)`
			)
		} else {
			await interaction.reply("None to sync, already up to date")
		}
	}
}
