import { type CommandMiddleware, CommandWithSubcommands } from "@buape/carbon"
import { devUserIds } from "../../config"
import { EmojiSyncCommand } from "./emoji-sync"
import { EmojiTestCommand } from "./emoji-test"

export class DeveloperCommands extends CommandWithSubcommands {
	name = "dev"
	description = "Developer-only commands"
	subcommands = [new EmojiSyncCommand(), new EmojiTestCommand()]
	middlewares = [developerMiddleware]
}

const developerMiddleware: CommandMiddleware = {
	async before(context) {
		return devUserIds.includes(context.interaction.user?.id ?? "")
	}
}
