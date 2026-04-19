import type { Prisma } from "@prisma/client"
import type { Card } from "../types/cards"
import { prisma } from "."

export async function appendCardToHand(
	gameId: string,
	userId: string,
	card: Card
) {
	return await prisma.$transaction(async (tx) => {
		const user = await tx.gamePlayer.findFirstOrThrow({
			where: {
				gameId,
				userId
			}
		})
		return await tx.gamePlayer.update({
			where: {
				gameId_userId: {
					gameId,
					userId
				}
			},
			data: {
				hand: [...user.hand, card] as Prisma.InputJsonValue[]
			}
		})
	})
}
