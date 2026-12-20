import { MessageFlags } from 'discord.js';

export async function requireMemberPermission(interaction, permission) {
	if (interaction.inGuild() && interaction.memberPermissions?.has(permission)) {
		return true;
	}

	await interaction.reply({
		content: '❌ You do not have permission to use this action.',
		flags: MessageFlags.Ephemeral
	});
	return false;
}
