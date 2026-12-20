import { PermissionFlagsBits, InteractionContextType, MessageFlags, ApplicationCommandType, TextInputStyle } from "discord.js";
import { MessageContextCommandBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, LabelBuilder, ModalBuilder, TextInputBuilder } from "@discordjs/builders";
import { handleBan } from "../../utils/ban";
import { requireMemberPermission } from "../../utils/permissions";

export default {
	data: new MessageContextCommandBuilder()
		.setName('Ban User (Message)')
		.setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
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
			.setCustomId('banUserMessageModal:' + message.id)
			.setTitle('Ban @' + target.user.username + ' (Referencing Message)');

		modal.addLabelComponents(
			new LabelBuilder()
				.setLabel("Reason for the ban (optional)")
				.setDescription("Through the bot, this will be sent to the banned user.")
				.setTextInputComponent(
					new TextInputBuilder()
								.setCustomId('reasonInput')
								.setStyle(TextInputStyle.Paragraph)
								.setRequired(false)
								.setPlaceholder('Breaking server rules')
				),
			new LabelBuilder()
				.setLabel("Delete Message History")
				.setDescription("Defaults to not deleting any message history.")
				.setStringSelectMenuComponent(
					new StringSelectMenuBuilder()
						.setCustomId('deleteMessageHistorySelect')
						.addOptions(new StringSelectMenuOptionBuilder().setLabel("Don't Delete Any").setValue('0').setDefault(true))
						.addOptions(new StringSelectMenuOptionBuilder().setLabel("Previous Hour").setValue('1'))
						.addOptions(new StringSelectMenuOptionBuilder().setLabel("Previous 6 Hours").setValue('6'))
						.addOptions(new StringSelectMenuOptionBuilder().setLabel("Previous 12 Hours").setValue('12'))
						.addOptions(new StringSelectMenuOptionBuilder().setLabel("Previous 24 Hours").setValue('24'))
						.addOptions(new StringSelectMenuOptionBuilder().setLabel("Previous 3 Days").setValue('72'))
						.addOptions(new StringSelectMenuOptionBuilder().setLabel("Previous 7 Days").setValue('168'))
				)
		);

		await interaction.showModal(modal);
	},
	modal_handlers: {
		"banUserMessageModal": async (interaction) => {
			if (!await requireMemberPermission(interaction, PermissionFlagsBits.BanMembers)) return true;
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

			const reason = interaction.components.getTextInputValue('reasonInput');
			const deleteMessageHistory = interaction.components.getStringSelectValues('deleteMessageHistorySelect')[0];

			await handleBan(target, reason, deleteMessageHistory, interaction, selectedMessage);
		}
	}
};
