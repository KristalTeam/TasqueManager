import { PermissionFlagsBits, InteractionContextType, MessageFlags, ApplicationCommandType, TextInputStyle } from "discord.js";
import { MessageContextCommandBuilder, ModalBuilder, TextInputBuilder, LabelBuilder } from "@discordjs/builders";
import { handleTimeout } from "../../utils/timeout";
import { requireMemberPermission } from "../../utils/permissions";

export default {
	data: new MessageContextCommandBuilder()
		.setName('Timeout User (Message)')
		.setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
		.setContexts(InteractionContextType.Guild),
	async execute(interaction) {

		const message = interaction.targetMessage;
		const targetUser = message.author;
		const target = await interaction.guild.members.fetch(targetUser.id);

		if (!target) {
			await interaction.reply({ content: '❌ User not found!' });
			return;
		}

		const modal = new ModalBuilder()
			.setCustomId('timeoutUserMessageModal:' + message.id)
			.setTitle('Timeout User (Referencing Message)');

		const durationInput = new TextInputBuilder()
			.setCustomId('durationInput')
			.setStyle(TextInputStyle.Short)
			.setRequired(true)
			.setPlaceholder('e.g., 30m, 2.5h, 4d12h');

		const reasonInput = new TextInputBuilder()
			.setCustomId('reasonInput')
			.setStyle(TextInputStyle.Paragraph)
			.setRequired(false)
			.setPlaceholder('Reason for the timeout');

		modal.addLabelComponents(
			new LabelBuilder()
				.setLabel("Duration of the timeout")
				.setDescription("Maximum duration is 28 days.")
				.setTextInputComponent(durationInput),
			new LabelBuilder()
				.setLabel("Reason for the timeout (optional)")
				.setTextInputComponent(reasonInput)
		);

		await interaction.showModal(modal);
	},
	modal_handlers: {
		"timeoutUserMessageModal": async (interaction) => {
			if (!await requireMemberPermission(interaction, PermissionFlagsBits.ModerateMembers)) return true;
			await interaction.deferReply({ flags: MessageFlags.Ephemeral });

			const messageID = interaction.customId.split(':', 2)[1];
			if (!messageID) {
				await interaction.editReply({ content: '❌ Message not found!' });
				return;
			}

			const selectedMessage = await interaction.guild.channels.cache.get(interaction.channelId).messages.fetch(messageID);
			if (!selectedMessage) {
				await interaction.editReply({ content: '❌ Message not found!' });
				return;
			}

			const userID = selectedMessage.author.id;
			const target = await interaction.guild.members.fetch(userID);
			if (!target) {
				await interaction.editReply({ content: '❌ User not found!' });
				return;
			}

			const duration = interaction.components.getTextInputValue('durationInput');
			const reason = interaction.components.getTextInputValue('reasonInput');

			await handleTimeout(target, duration, reason, interaction, selectedMessage);
		}
	}
};
