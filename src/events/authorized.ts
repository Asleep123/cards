import {
	ApplicationAuthorizedListener,
	ApplicationIntegrationType,
	type ListenerEvent,
	type ListenerEventData
} from "@buape/carbon"

export default class ApplicationAuthorized extends ApplicationAuthorizedListener {
	async handle(
		data: ListenerEventData[typeof ListenerEvent.ApplicationAuthorized]
	) {
		if (data.integration_type === ApplicationIntegrationType.GuildInstall) {
			console.log(`Added to server ${data.guild?.name} (${data.guild?.id})`)
		} else {
			console.log(`Added to user ${data.user.username} (${data.user.id})`)
		}
	}
}
