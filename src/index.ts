import { Client } from "@buape/carbon"
import { createServer } from "@buape/carbon/adapters/bun"
import { DeveloperCommands } from "./commands/dev"
import PingCommand from "./commands/ping"
import { PlayCommand } from "./commands/play"
import { env } from "./config/env"
import ApplicationAuthorized from "./events/authorized"

export const client = new Client(
	{
		baseUrl: env.BASE_URL,
		clientId: env.DISCORD_CLIENT_ID,
		publicKey: env.DISCORD_PUBLIC_KEY,
		token: env.DISCORD_TOKEN,
		autoDeploy: true,
		disableDeployRoute: true
	},
	{
		commands: [new PingCommand(), new DeveloperCommands(), new PlayCommand()],
		listeners: [new ApplicationAuthorized()]
	}
)

createServer(client, { port: env.PORT })
console.log(`Listening on port ${env.PORT}`)
