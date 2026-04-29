const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;

const commands = [
  new SlashCommandBuilder()
    .setName('vote')
    .setDescription('Enregistre un ou tous tes votes Excalia')
    .addIntegerOption(o =>
      o.setName('site')
        .setDescription('Site spécifique (laisser vide = tous)')
        .addChoices(
          { name: 'top-serveurs.net (2h)',            value: 0 },
          { name: 'serveursminecraft.org (24h)',       value: 1 },
          { name: 'serveur-prive.net (1h30)',          value: 2 },
          { name: 'serveur-minecraft-vote.fr (1h30)', value: 3 },
          { name: 'serveur-minecraft.com (24h)',       value: 4 },
        )
    ),
  new SlashCommandBuilder().setName('statut').setDescription('Voir le temps restant pour chaque site'),
  new SlashCommandBuilder().setName('liens').setDescription('Affiche tous les liens de vote'),
  new SlashCommandBuilder().setName('rappel').setDescription('Active ou désactive les pings automatiques'),
  new SlashCommandBuilder().setName('reset').setDescription('Remet tous les cooldowns à zéro'),
  new SlashCommandBuilder().setName('prochain').setDescription('Affiche les sites disponibles maintenant'),
  new SlashCommandBuilder().setName('nasir').setDescription('👑'),
].map(c => c.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands })
  .then(() => console.log('Commandes enregistrées !'))
  .catch(console.error);
