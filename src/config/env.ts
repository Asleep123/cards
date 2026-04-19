import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

export const env = createEnv({
	server: {
		DISCORD_TOKEN: z.string(),
		DISCORD_PUBLIC_KEY: z.string(),
		DISCORD_CLIENT_ID: z.string(),
		BASE_URL: z.string(),
        PORT: z.string().default("3000")
	},
	runtimeEnv: process.env
})
