const { Client, GatewayIntentBits } = require('discord.js');
const axios = require('axios');
const { WebcastPushConnection } = require('tiktok-live-connector');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// 🔑 CONFIGURACIÓN
require("dotenv").config();

const TOKEN = process.env.TOKEN;
const ALERT_CHANNEL = "「🎬」𝐒𝐓𝐑𝐄𝐀𝐌-𝐎𝐍";
let tiktokUsers = ["santurronrp2"];

// 🔴 TIKTOK
 let tiktokConnections = [];

function startTikTok() {
  // cerrar conexiones anteriores
  tiktokConnections.forEach(t => {
    try { t.disconnect(); } catch {}
  });

  tiktokConnections = [];

  // crear nuevas conexiones
  tiktokUsers.forEach(user => {
    const tiktok = new WebcastPushConnection(user, {
      disableEulerFallbacks: true
    });

    tiktok.on('streamStart', () => {
      const channel = client.channels.cache.find(c => c.name === ALERT_CHANNEL);

      if (channel) {
        channel.send(`@everyone 📱 ${user} está en vivo en TikTok 🔴`);
      }
    });

    tiktok.connect();
    tiktokConnections.push(tiktok);
  });
}

// 👇 COMANDOS
client.on("messageCreate", (message) => {
  if (message.author.bot) return;

  if (message.content.startsWith("!add ")) {
    const user = message.content.split(" ")[1];

    if (!tiktokUsers.includes(user)) {
      tiktokUsers.push(user);
      message.reply(`✅ Agregado: ${user}`);
    } else {
      message.reply("⚠️ Ya está en la lista");
    }
  }

  if (message.content.startsWith("!remove ")) {
    const user = message.content.split(" ")[1];

    tiktokUsers = tiktokUsers.filter(u => u !== user);
    message.reply(`❌ Eliminado: ${user}`);
  }

  if (message.content === "!list") {
    message.reply(`📋 Lista:\n${tiktokUsers.join("\n")}`);
  }
});

// iniciar TikTok
startTikTok();
client.once("ready", () => {
  const states = [
    "TikTok Live 🔴",
    "! CordobitA.",
    
  ];

  let i = 0;

  setInterval(() => {
    client.user.setActivity(states[i], { type: 2 });
    i = (i + 1) % states.length;
  }, 5000);
});
// Login del bot
client.login(TOKEN);