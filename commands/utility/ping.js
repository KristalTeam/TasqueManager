import { MessageFlags } from 'discord.js';
import { ChatInputCommandBuilder } from '@discordjs/builders';

export default {
	data: new ChatInputCommandBuilder()
		.setName('ping')
		.setDescription('Test if the bot is working.'),
	async execute(interaction) {
		await interaction.reply({ content: 'Order, order!', flags: MessageFlags.Ephemeral });
	},
};
