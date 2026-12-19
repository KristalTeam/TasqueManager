import { MessageFlags, ButtonStyle } from 'discord.js';
import { ChatInputCommandBuilder, TextDisplayBuilder, ActionRowBuilder, PrimaryButtonBuilder } from '@discordjs/builders';

class ThornRingCommand {
	constructor() {
		this.data = new ChatInputCommandBuilder()
			.setName('thornring')
			.setDescription('* That\'s not... the... ThornRing, is it...?.');
	}

	async execute(interaction) {
		const components = [
			new TextDisplayBuilder().setContent("\\* That's not... the... ThornRing, is it...?"),
			new ActionRowBuilder()
				.addComponents(
					new PrimaryButtonBuilder()
						.setLabel("Equip")
						.setEmoji({
							name: "❤️",
						})
						.setCustomId("equip_a"),
					new PrimaryButtonBuilder()
						.setLabel("Equip")
						.setEmoji({
							name: "❤️",
						})
						.setCustomId("equip_b"),
				),
		];

		await interaction.reply({ components: components, flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral });
	}
}

export default new ThornRingCommand();