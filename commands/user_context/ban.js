import { PermissionFlagsBits, InteractionContextType, MessageFlags, ApplicationCommandType, TextInputStyle } from "discord.js";
import { UserContextCommandBuilder, ModalBuilder, TextInputBuilder, LabelBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } from "@discordjs/builders";
import { handleBan } from "../../utils/ban";
import { requireMemberPermission } from "../../utils/permissions";

export default {
	data: new UserContextCommandBuilder()
		.setName('Ban User')
		.setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
		.setContexts(InteractionContextType.Guild),
	async execute(interaction) {
		const target = interaction.targetMember;

		if (!target) {
			await interaction.reply({ content: '❌ User not found!' });
			return;
		}

		const modal = new ModalBuilder()
			.setCustomId('banUserModal:' + target.id)
			.setTitle('Ban @' + target.user.username);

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
		"banUserModal": async (interaction) => {
			if (!await requireMemberPermission(interaction, PermissionFlagsBits.BanMembers)) return true;
			await interaction.deferReply({ flags: MessageFlags.Ephemeral });

			const targetId = interaction.customId.split(':', 2)[1];
			if (!targetId) {
				await interaction.editReply({ content: '❌ User not found!' });
				return;
			}

			const target = await interaction.guild.members.fetch(targetId);
			if (!target) {
				await interaction.editReply({ content: '❌ User not found!' });
				return;
			}

			const reason = interaction.components.getTextInputValue('reasonInput');
			const deleteMessageHistory = interaction.components.getStringSelectValues('deleteMessageHistorySelect')[0];

			await handleBan(target, reason, deleteMessageHistory, interaction);
		}
	}
};
