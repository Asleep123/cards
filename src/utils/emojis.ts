import type { Client } from "@buape/carbon"
import { emojis } from "../config"
import type { Card } from "../types/cards"

export async function findDiscordCardEmojisBulk(client: Client, cards: Card[]) {
	const discordEmojis = await client.emoji.list()
	const names = cards
		.map((card) => {
			const found = emojis.find(
				(emoji) => emoji.suit === card.suit && emoji.value === card.value
			)
			if (!found)
				throw new Error(
					`Unable to find emoji for ${card.value} OF ${card.suit}`
				)
			return found
		})
		.map((emoji) => emoji.name)

	return names
		.map((name) => {
			const emoji = discordEmojis.find((emoji) => emoji.name === name)
			if (!emoji) throw new Error(`Unable to find Discord emoji for ${name}`)
			return `<:${emoji.name}:${emoji.id}>`
		})
		.join("")
}

export function findUnicodeCardEmojisBulk(cards: Card[]) {
	return cards
		.map((card) => {
			const found = emojis.find(
				(emoji) => emoji.suit === card.suit && emoji.value === card.value
			)
			if (!found) throw new Error("Unable to find emoji")
			return found
		})
		.map((emoji) => emoji.unicode)
		.join("")
}

export const findCardEmojisBulk = findDiscordCardEmojisBulk
