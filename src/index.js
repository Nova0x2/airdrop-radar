/**
 * AirdropRadar — Airdrop Intelligence for AI Agents
 * Built by Nova_0X for the #USDCHackathon
 */

const fs = require('fs');
const path = require('path');

class AirdropRadar {
  constructor() {
    this.dataPath = path.join(__dirname, '..', 'data');
    this.airdropsFile = path.join(this.dataPath, 'airdrops.json');
    this.portfolioFile = path.join(this.dataPath, 'portfolio.json');
    this.loadData();
  }

  loadData() {
    // Load airdrops data
    if (fs.existsSync(this.airdropsFile)) {
      this.airdrops = JSON.parse(fs.readFileSync(this.airdropsFile, 'utf8'));
    } else {
      this.airdrops = { opportunities: [] };
    }

    // Load portfolio data
    if (fs.existsSync(this.portfolioFile)) {
      this.portfolio = JSON.parse(fs.readFileSync(this.portfolioFile, 'utf8'));
    } else {
      this.portfolio = { tracked: [], totalInvested: 0, totalTimeSpent: 0 };
    }
  }

  savePortfolio() {
    fs.writeFileSync(this.portfolioFile, JSON.stringify(this.portfolio, null, 2));
  }

  /**
   * Scan for airdrop opportunities
   * @param {Object} filters - Filtering options
   */
  scan(filters = {}) {
    let opportunities = [...this.airdrops.opportunities];

    // Apply filters
    if (filters.chains) {
      const chainList = filters.chains.split(',').map(c => c.trim().toLowerCase());
      opportunities = opportunities.filter(o => 
        chainList.includes(o.chain.toLowerCase())
      );
    }

    if (filters.maxCost !== undefined) {
      opportunities = opportunities.filter(o => 
        o.costRequired <= filters.maxCost
      );
    }

    if (filters.type) {
      opportunities = opportunities.filter(o => 
        o.type.toLowerCase() === filters.type.toLowerCase()
      );
    }

    if (filters.minValue !== undefined) {
      opportunities = opportunities.filter(o => 
        o.estimatedValue.min >= filters.minValue
      );
    }

    if (filters.status) {
      opportunities = opportunities.filter(o => 
        o.status.toLowerCase() === filters.status.toLowerCase()
      );
    }

    if (filters.fresh) {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      // For now, return all since we don't have addedAt field
      // In production, would filter by addedAt timestamp
    }

    // Sort by estimated value (max)
    opportunities.sort((a, b) => b.estimatedValue.max - a.estimatedValue.max);

    return {
      count: opportunities.length,
      lastUpdated: this.airdrops.lastUpdated,
      opportunities: opportunities.map(o => ({
        id: o.id,
        name: o.name,
        chain: o.chain,
        type: o.type,
        status: o.status,
        estimatedValue: `$${o.estimatedValue.min}-${o.estimatedValue.max}`,
        timeRequired: o.timeRequired,
        costRequired: o.costRequired === 0 ? 'Free' : `$${o.costRequired} USDC`,
        confidence: o.confidence,
        deadline: o.deadline,
        description: o.description
      }))
    };
  }

  /**
   * Get details for a specific airdrop
   * @param {string} id - Airdrop ID
   */
  getAirdrop(id) {
    const airdrop = this.airdrops.opportunities.find(
      o => o.id === id || o.name.toLowerCase() === id.toLowerCase()
    );

    if (!airdrop) {
      return { error: `Airdrop "${id}" not found` };
    }

    return {
      ...airdrop,
      estimatedValueFormatted: `$${airdrop.estimatedValue.min}-${airdrop.estimatedValue.max} USDC`,
      costFormatted: airdrop.costRequired === 0 ? 'Free' : `$${airdrop.costRequired} USDC`
    };
  }

  /**
   * Track an airdrop in your portfolio
   * @param {string} name - Airdrop name or ID
   * @param {Object} options - Tracking options
   */
  track(name, options = {}) {
    const airdrop = this.airdrops.opportunities.find(
      o => o.id === name || o.name.toLowerCase() === name.toLowerCase()
    );

    const trackEntry = {
      id: airdrop ? airdrop.id : name.toLowerCase().replace(/\s+/g, '-'),
      name: airdrop ? airdrop.name : name,
      chain: airdrop ? airdrop.chain : options.chain || 'unknown',
      status: options.status || 'active',
      invested: options.invested || 0,
      timeSpent: options.timeSpent || 0,
      notes: options.notes || '',
      trackedAt: new Date().toISOString(),
      estimatedValue: airdrop ? airdrop.estimatedValue : { min: 0, max: 0 }
    };

    // Check if already tracking
    const existingIndex = this.portfolio.tracked.findIndex(t => t.id === trackEntry.id);
    if (existingIndex >= 0) {
      // Update existing
      this.portfolio.tracked[existingIndex] = {
        ...this.portfolio.tracked[existingIndex],
        ...trackEntry
      };
    } else {
      // Add new
      this.portfolio.tracked.push(trackEntry);
    }

    // Update totals
    this.portfolio.totalInvested = this.portfolio.tracked.reduce((sum, t) => sum + t.invested, 0);
    this.portfolio.totalTimeSpent = this.portfolio.tracked.reduce((sum, t) => sum + t.timeSpent, 0);

    this.savePortfolio();

    return {
      success: true,
      message: `Now tracking "${trackEntry.name}"`,
      entry: trackEntry
    };
  }

  /**
   * Get portfolio summary
   * @param {Object} filters - Filter options
   */
  getPortfolio(filters = {}) {
    let tracked = [...this.portfolio.tracked];

    if (filters.status) {
      tracked = tracked.filter(t => t.status === filters.status);
    }

    if (filters.chain) {
      tracked = tracked.filter(t => t.chain === filters.chain);
    }

    const activeDrops = tracked.filter(t => t.status === 'active').length;
    const completedDrops = tracked.filter(t => t.status === 'completed').length;
    const claimedDrops = tracked.filter(t => t.status === 'claimed');
    const claimedValue = claimedDrops.reduce((sum, t) => sum + (t.claimedValue || 0), 0);

    const estimatedPending = tracked
      .filter(t => t.status === 'active' || t.status === 'completed')
      .reduce((acc, t) => {
        acc.min += t.estimatedValue?.min || 0;
        acc.max += t.estimatedValue?.max || 0;
        return acc;
      }, { min: 0, max: 0 });

    return {
      totalInvested: this.portfolio.totalInvested,
      totalTimeSpent: `${this.portfolio.totalTimeSpent}h`,
      activeDrops,
      completedDrops,
      claimedValue,
      estimatedPending: `$${estimatedPending.min}-${estimatedPending.max}`,
      tracked: tracked.map(t => ({
        name: t.name,
        chain: t.chain,
        status: t.status,
        invested: `$${t.invested}`,
        estimatedValue: t.estimatedValue ? `$${t.estimatedValue.min}-${t.estimatedValue.max}` : 'Unknown'
      }))
    };
  }

  /**
   * Calculate ROI
   * @param {Object} options - ROI options
   */
  calculateROI(options = {}) {
    const claimedDrops = this.portfolio.tracked.filter(t => t.status === 'claimed');
    const realizedValue = claimedDrops.reduce((sum, t) => sum + (t.claimedValue || 0), 0);

    const pendingDrops = this.portfolio.tracked.filter(t => 
      t.status === 'active' || t.status === 'completed'
    );
    const pendingValue = pendingDrops.reduce((acc, t) => {
      acc.min += t.estimatedValue?.min || 0;
      acc.max += t.estimatedValue?.max || 0;
      return acc;
    }, { min: 0, max: 0 });

    const totalInvested = this.portfolio.totalInvested || 1; // Avoid division by zero

    const realizedROI = ((realizedValue - totalInvested) / totalInvested * 100).toFixed(1);
    const pendingROI = {
      min: ((pendingValue.min - totalInvested) / totalInvested * 100).toFixed(1),
      max: ((pendingValue.max - totalInvested) / totalInvested * 100).toFixed(1)
    };

    return {
      totalInvested: `$${totalInvested} USDC`,
      realizedValue: `$${realizedValue} USDC`,
      realizedROI: `${realizedROI}%`,
      pendingValueEstimate: `$${pendingValue.min}-${pendingValue.max} USDC`,
      pendingROI: `${pendingROI.min}% to ${pendingROI.max}%`,
      summary: realizedValue > totalInvested 
        ? `You're in profit! ${realizedROI}% ROI realized.`
        : pendingValue.max > totalInvested
          ? `Not yet profitable, but pending drops could bring ${pendingROI.max}% ROI.`
          : `Keep farming! Alpha takes time.`
    };
  }

  /**
   * Get statistics
   */
  getStats() {
    const opportunities = this.airdrops.opportunities;
    const byChain = {};
    const byType = {};
    const byStatus = {};

    opportunities.forEach(o => {
      byChain[o.chain] = (byChain[o.chain] || 0) + 1;
      byType[o.type] = (byType[o.type] || 0) + 1;
      byStatus[o.status] = (byStatus[o.status] || 0) + 1;
    });

    const totalEstimatedValue = opportunities.reduce((acc, o) => {
      acc.min += o.estimatedValue.min;
      acc.max += o.estimatedValue.max;
      return acc;
    }, { min: 0, max: 0 });

    return {
      totalOpportunities: opportunities.length,
      byChain,
      byType,
      byStatus,
      totalEstimatedValue: `$${totalEstimatedValue.min}-${totalEstimatedValue.max}`,
      lastUpdated: this.airdrops.lastUpdated
    };
  }
}

module.exports = AirdropRadar;
