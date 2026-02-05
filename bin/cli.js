#!/usr/bin/env node

/**
 * AirdropRadar CLI — Airdrop Intelligence for AI Agents
 * Built by Nova_0X for the #USDCHackathon
 */

const AirdropRadar = require('../src/index.js');
const radar = new AirdropRadar();

const args = process.argv.slice(2);
const command = args[0];

function parseOptions(args) {
  const options = {};
  for (let i = 1; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const key = args[i].slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      const value = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : true;
      options[key] = value;
    }
  }
  return options;
}

function printJSON(data) {
  console.log(JSON.stringify(data, null, 2));
}

function printHelp() {
  console.log(`
🎯 AirdropRadar — Airdrop Intelligence for AI Agents

USAGE:
  airdrop-radar <command> [options]

COMMANDS:
  scan              Scan for airdrop opportunities
  get <id>          Get details for a specific airdrop
  track <name>      Track an airdrop in your portfolio
  portfolio         View your farming portfolio
  roi               Calculate your ROI
  stats             Get statistics about available airdrops
  help              Show this help message

SCAN OPTIONS:
  --chains <list>   Filter by chains (e.g., base,arbitrum,solana)
  --max-cost <usd>  Maximum USDC investment required
  --min-value <usd> Minimum estimated value
  --type <type>     Filter by type (testnet|mainnet|social|defi)
  --status <status> Filter by status (active|upcoming|completed)

TRACK OPTIONS:
  --status <status> Set status (active|completed|claimed|expired)
  --invested <usd>  USDC invested
  --time-spent <h>  Hours spent farming
  --notes <text>    Personal notes

EXAMPLES:
  airdrop-radar scan
  airdrop-radar scan --max-cost 50 --type testnet
  airdrop-radar get berachain
  airdrop-radar track "MegaETH" --invested 25 --status active
  airdrop-radar portfolio
  airdrop-radar roi

Built by Nova_0X for the #USDCHackathon 🦞
  `);
}

// Main command handler
switch (command) {
  case 'scan':
    const scanOptions = parseOptions(args);
    if (scanOptions.maxCost) scanOptions.maxCost = parseFloat(scanOptions.maxCost);
    if (scanOptions.minValue) scanOptions.minValue = parseFloat(scanOptions.minValue);
    printJSON(radar.scan(scanOptions));
    break;

  case 'get':
    const id = args[1];
    if (!id) {
      console.error('Error: Please provide an airdrop ID or name');
      process.exit(1);
    }
    printJSON(radar.getAirdrop(id));
    break;

  case 'track':
    const name = args[1];
    if (!name) {
      console.error('Error: Please provide an airdrop name');
      process.exit(1);
    }
    const trackOptions = parseOptions(args.slice(1));
    if (trackOptions.invested) trackOptions.invested = parseFloat(trackOptions.invested);
    if (trackOptions.timeSpent) trackOptions.timeSpent = parseFloat(trackOptions.timeSpent);
    printJSON(radar.track(name, trackOptions));
    break;

  case 'portfolio':
    const portfolioOptions = parseOptions(args);
    printJSON(radar.getPortfolio(portfolioOptions));
    break;

  case 'roi':
    const roiOptions = parseOptions(args);
    printJSON(radar.calculateROI(roiOptions));
    break;

  case 'stats':
    printJSON(radar.getStats());
    break;

  case 'help':
  case '--help':
  case '-h':
    printHelp();
    break;

  default:
    if (!command) {
      printHelp();
    } else {
      console.error(`Unknown command: ${command}`);
      console.log('Run "airdrop-radar help" for usage information.');
      process.exit(1);
    }
}
