import { PermissionFlagsBits, InteractionContextType, MessageFlags, ApplicationCommandType, TextInputStyle } from "discord.js";
import { UserContextCommandBuilder, ModalBuilder, TextInputBuilder, LabelBuilder } from "@discordjs/builders";
import { handleTimeout } from "../../utils/timeout";
import { requireMemberPermission } from "../../utils/permissions";

export default {
	data: new UserContextCommandBuilder()
		.setName('Timeout User')
		.setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
		.setContexts(InteractionContextType.Guild),
	async execute(interaction) {
		const target = interaction.targetMember;

		if (!target) {
			await interaction.reply({ content: '❌ User not found!' });
			return;
		}

		const modal = new ModalBuilder()
			.setCustomId('timeoutUserModal:' + target.id)
			.setTitle('Timeout User');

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
		"timeoutUserModal": async (interaction) => {
			if (!await requireMemberPermission(interaction, PermissionFlagsBits.ModerateMembers)) return true;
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

			const duration = interaction.components.getTextInputValue('durationInput');
			const reason = interaction.components.getTextInputValue('reasonInput');

			await handleTimeout(target, duration, reason, interaction);
		}
	}
};
