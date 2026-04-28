const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = '1317930512433545217';
const USER_ID = '1302579771548373023';
const CHECK_INTERVAL = 10 * 60 * 1000;

const SITES = [
  { id: 0, name: 'top-serveurs.net',         cooldown: 2 * 60 * 60 * 1000,   url: 'https://top-serveurs.net/minecraft/vote/excalia?pseudo=momort02' },
  { id: 1, name: 'serveursminecraft.org',     cooldown: 24 * 60 * 60 * 1000,  url: 'https://www.serveursminecraft.org/serveur/2636/' },
  { id: 2, name: 'serveur-prive.net',         cooldown: 1.5 * 60 * 60 * 1000, url: 'https://serveur-prive.net/minecraft/excalia/vote/momort02' },
  { id: 3, name: 'serveur-minecraft-vote.fr', cooldown: 1.5 * 60 * 60 * 1000, url: 'https://serveur-minecraft-vote.fr/serveurs/excaliamc.1718/vote?pseudo=momort02' },
  { id: 4, name: 'serveur-minecraft.com',     cooldown: 24 * 60 * 60 * 1000,  url: 'https://serveur-minecraft.com/2168?pseudo=momort02' },
];

const lastVote = {};
const notified = {};

client.once('ready', () => {
  console.log(`Bot connecté : ${client.user.tag}`);
  setInterval(checkAll, CHECK_INTERVAL);
  checkAll();
});

async function checkAll() {
  const channel = await client.channels.fetch(CHANNEL_ID);
  const now = Date.now();
  for (const site of SITES) {
    const last = lastVote[site.id];
    if (!last) continue;
    if (now >= last + site.cooldown && !notified[site.id]) {
      notified[site.id] = true;
      await channel.send(`<@${USER_ID}> ✅ Tu peux voter sur **${site.name}** !\n${site.url}`);
    }
  }
}

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'vote') {
    const siteId = interaction.options.getInteger('site');
    const now = Date.now();

    if (siteId === null) {
      for (const site of SITES) {
        lastVote[site.id] = now;
        notified[site.id] = false;
      }
      const lines = SITES.map(s => `**${s.name}** → <t:${Math.floor((now + s.cooldown) / 1000)}:R>`).join('\n');
      await interaction.reply(`✅ Tous les votes enregistrés !\n${lines}`);
    } else {
      const site = SITES.find(s => s.id === siteId);
      if (!site) { await interaction.reply('Site invalide.'); return; }
      lastVote[site.id] = now;
      notified[site.id] = false;
      await interaction.reply(`✅ Vote enregistré pour **${site.name}** !\nProchain vote : <t:${Math.floor((now + site.cooldown) / 1000)}:R>`);
    }
  }

  if (interaction.commandName === 'statut') {
    const now = Date.now();
    const lines = SITES.map(site => {
      const last = lastVote[site.id];
      if (!last) return `🔵 **${site.name}** — pas encore voté`;
      if (now >= last + site.cooldown) return `✅ **${site.name}** — disponible maintenant !`;
      return `⏳ **${site.name}** — <t:${Math.floor((last + site.cooldown) / 1000)}:R>`;
    });
    await interaction.reply(lines.join('\n'));
  }
});

client.login(TOKEN);
