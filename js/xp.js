/* ========================================
   XP & Leveling System
   ======================================== */

const XPSystem = {
    // XP per level
    XP_PER_LEVEL: 100,

    // XP rewards
    REWARDS: {
        JOIN_PARTY: 50,
        COMPLETE_PARTY: 100,
        ADD_FRIEND: 25,
        DAILY_LOGIN: 10
    },

    /**
     * Calculate level from total XP
     */
    getLevel(totalXP) {
        return Math.floor(totalXP / this.XP_PER_LEVEL) + 1;
    },

    /**
     * Get XP progress within current level (0-100)
     */
    getLevelProgress(totalXP) {
        return totalXP % this.XP_PER_LEVEL;
    },

    /**
     * Get percentage progress within current level
     */
    getProgressPercent(totalXP) {
        return (this.getLevelProgress(totalXP) / this.XP_PER_LEVEL) * 100;
    },

    /**
     * Get XP needed for next level
     */
    getXPToNextLevel(totalXP) {
        return this.XP_PER_LEVEL - this.getLevelProgress(totalXP);
    },

    /**
     * Award XP to user
     */
    awardXP(user, action) {
        const reward = this.REWARDS[action] || 0;
        if (reward > 0) {
            const oldLevel = this.getLevel(user.xp);
            user.xp += reward;
            const newLevel = this.getLevel(user.xp);

            // Check for level up
            if (newLevel > oldLevel) {
                this.onLevelUp(user, newLevel);
            }

            // Save user
            Auth.saveCurrentUser();

            return {
                xpAwarded: reward,
                totalXP: user.xp,
                leveledUp: newLevel > oldLevel,
                newLevel: newLevel
            };
        }
        return null;
    },

    /**
     * Handle level up event
     */
    onLevelUp(user, newLevel) {
        console.log(`🎉 Level Up! Now level ${newLevel}`);
        // Could trigger celebration animation
    },

    /**
     * Render XP meter component
     */
    renderXPMeter(user) {
        const level = this.getLevel(user.xp);
        const progress = this.getProgressPercent(user.xp);
        const currentXP = this.getLevelProgress(user.xp);

        return `
            <div class="xp-meter">
                <div class="xp-header">
                    <div class="xp-level">
                        <span class="level-badge">LVL ${level}</span>
                        <span class="xp-text">${user.xp} XP Total</span>
                    </div>
                    <span class="xp-text">${currentXP}/${this.XP_PER_LEVEL} XP</span>
                </div>
                <div class="xp-bar">
                    <div class="xp-fill" style="width: ${progress}%"></div>
                </div>
            </div>
        `;
    }
};

// Make globally available
window.XPSystem = XPSystem;
