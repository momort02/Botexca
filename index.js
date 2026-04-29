const { Client, GatewayIntentBits, ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = '1317930512433545217';
const USER_ID = '1302579771548373023';

const SITES = [
  { id: 0, name: 'top-serveurs.net',         cooldown: 2 * 60 * 60 * 1000,   url: 'https://top-serveurs.net/minecraft/vote/excalia?pseudo=momort02' },
  { id: 1, name: 'serveursminecraft.org',     cooldown: 24 * 60 * 60 * 1000,  url: 'https://www.serveursminecraft.org/serveur/2636/' },
  { id: 2, name: 'serveur-prive.net',         cooldown: 1.5 * 60 * 60 * 1000, url: 'https://serveur-prive.net/minecraft/excalia/vote/momort02' },
  { id: 3, name: 'serveur-minecraft-vote.fr', cooldown: 1.5 * 60 * 60 * 1000, url: 'https://serveur-minecraft-vote.fr/serveurs/excaliamc.1718/vote?pseudo=momort02' },
  { id: 4, name: 'serveur-minecraft.com',     cooldown: 24 * 60 * 60 * 1000,  url: 'https://serveur-minecraft.com/2168?pseudo=momort02' },
];

const lastVote = {};
const timers = {};
let pingsEnabled = true;
let channel = null;

client.on('clientReady', async () => {
  console.log(`Bot connecté : ${client.user.tag}`);
  try {
    channel = await client.channels.fetch(CHANNEL_ID);
    console.log(`Channel trouvé : ${channel.name}`);
  } catch (e) {
    console.error('Impossible d\'accéder au channel :', e.message);
  }
});

function scheduleReminder(site) {
  if (timers[site.id]) { clearTimeout(timers[site.id]); timers[site.id] = null; }
  const last = lastVote[site.id];
  if (!last) return;
  const delay = (last + site.cooldown) - Date.now();
  if (delay <= 0) return;
  timers[site.id] = setTimeout(async () => {
    if (!pingsEnabled || !channel) return;
    await channel.send(`<@${USER_ID}> ✅ Tu peux voter sur **${site.name}** !\n${site.url}`);
    timers[site.id] = null;
  }, delay);
  console.log(`Timer set pour ${site.name} dans ${Math.round(delay / 60000)} min`);
}

function confirmationRow() {
  const btn = new ButtonBuilder()
    .setLabel('✅ Confirmer les votes sur Excalia')
    .setURL('https://www.excalia.fr/vote?pseudo=momort02')
    .setStyle(ButtonStyle.Link);
  return new ActionRowBuilder().addComponents(btn);
}

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  try { await interaction.deferReply(); } catch { return; }

  const now = Date.now();

  try {
    if (interaction.commandName === 'vote') {
      const siteId = interaction.options.getInteger('site');
      if (siteId === null) {
        for (const site of SITES) { lastVote[site.id] = now; scheduleReminder(site); }
        const lines = SITES.map(s => `**${s.name}** → <t:${Math.floor((now + s.cooldown) / 1000)}:R>`).join('\n');
        await interaction.editReply(`✅ Tous les votes enregistrés !\n${lines}`);
      } else {
        const site = SITES.find(s => s.id === siteId);
        if (!site) { await interaction.editReply('Site invalide.'); return; }
        lastVote[site.id] = now;
        scheduleReminder(site);
        await interaction.editReply(`✅ Vote enregistré pour **${site.name}** !\nProchain vote : <t:${Math.floor((now + site.cooldown) / 1000)}:R>`);
      }
    }

    if (interaction.commandName === 'statut') {
      const lines = SITES.map(site => {
        const last = lastVote[site.id];
        if (!last) return `🔵 **${site.name}** — pas encore voté`;
        if (now >= last + site.cooldown) return `✅ **${site.name}** — disponible maintenant !`;
        return `⏳ **${site.name}** — <t:${Math.floor((last + site.cooldown) / 1000)}:R>`;
      });
      await interaction.editReply(lines.join('\n'));
    }

    if (interaction.commandName === 'liens') {
      const lines = SITES.map(s => `**${s.name}**\n${s.url}`).join('\n\n');
      await interaction.editReply({ content: `🗳️ **Liens de vote :**\n\n${lines}`, components: [confirmationRow()] });
    }

    if (interaction.commandName === 'rappel') {
      pingsEnabled = !pingsEnabled;
      await interaction.editReply(`🔔 Pings automatiques : **${pingsEnabled ? 'activés' : 'désactivés'}**`);
    }

    if (interaction.commandName === 'reset') {
      for (const site of SITES) {
        lastVote[site.id] = null;
        if (timers[site.id]) { clearTimeout(timers[site.id]); timers[site.id] = null; }
      }
      await interaction.editReply('🔄 Tous les cooldowns ont été remis à zéro.');
    }

    if (interaction.commandName === 'prochain') {
      const available = SITES.filter(s => !lastVote[s.id] || now >= lastVote[s.id] + s.cooldown);
      if (available.length > 0) {
        const lines = available.map(s => `✅ **${s.name}**\n${s.url}`).join('\n\n');
        await interaction.editReply({ content: `🗳️ **Sites disponibles maintenant :**\n\n${lines}`, components: [confirmationRow()] });
      } else {
        const next = SITES.reduce((min, s) => {
          const t = (lastVote[s.id] || 0) + s.cooldown;
          return t < min.t ? { t, site: s } : min;
        }, { t: Infinity, site: null });
        await interaction.editReply(`⏳ Aucun vote disponible. Prochain : **${next.site.name}** <t:${Math.floor(next.t / 1000)}:R>`);
      }
    }

    if (interaction.commandName === 'nasir') {
      await interaction.editReply({ content: '👑', files: [{ attachment: 'https://media2.giphy.com/media/fJ8E8vlwp75WAO0Rhl/giphy.gif', name: 'nasir.gif' }] });
    }

  } catch (e) {
    console.error('Erreur commande :', e.message);
  }
});

client.login(TOKEN);
