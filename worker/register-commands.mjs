/* Registers the /inbox command and the "Add to quest inbox" message command
   with Discord, from a terminal. The worker can do this itself if it's given
   DISCORD_BOT_TOKEN (see README.md); this is for keeping the token off it.
   Run it once after creating the Discord app, and again only if the
   commands in src/discord.js change:

     npm run register

   It asks for the app's Application ID and bot token (Discord Developer
   Portal → your app → General Information / Bot). The token is only used
   for this one call; it isn't saved anywhere and the Worker never has it.
   DISCORD_APP_ID and DISCORD_BOT_TOKEN in the environment skip the
   questions. */
import readline from 'node:readline';
import { COMMANDS } from './src/discord.js';

function ask(question, hidden){
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  if(hidden){
    /* Don't echo the token to the screen. */
    rl._writeToOutput = s => { if(s.startsWith(question)) process.stdout.write(s); };
  }
  return new Promise(resolve => rl.question(question, answer => {
    rl.close();
    if(hidden) process.stdout.write('\n');
    resolve(answer.trim());
  }));
}

const appId = process.env.DISCORD_APP_ID || await ask('Application ID: ');
const token = process.env.DISCORD_BOT_TOKEN || await ask('Bot token (hidden): ', true);

if(!/^\d{5,25}$/.test(appId)){
  console.error('That Application ID should be a long number. Copy it from General Information.');
  process.exit(1);
}

const res = await fetch(`https://discord.com/api/v10/applications/${appId}/commands`, {
  method: 'PUT',
  headers: { 'Authorization': `Bot ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'DiscordBot (https://princessandpaladin.com, 1)' },
  body: JSON.stringify(COMMANDS)
});
const body = await res.json().catch(() => ({}));

if(!res.ok){
  console.error(`Discord said ${res.status}:`, JSON.stringify(body, null, 2));
  if(res.status === 401) console.error('\nThe bot token was refused. Reset it on the Bot page and try again.');
  process.exit(1);
}
console.log(`Registered ${body.length} commands: ${body.map(c => c.type === 1 ? '/' + c.name : '"' + c.name + '"').join(', ')}.`);
console.log('They can take a minute to show up. Restart Discord if they don’t.');
