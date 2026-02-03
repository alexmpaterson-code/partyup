/* ========================================
   Statistics System
   ======================================== */

const Stats = {
    /**
     * Get user statistics
     */
    getUserStats(user) {
        return {
            level: XPSystem.getLevel(user.xp),
            totalXP: user.xp,
            xpProgress: XPSystem.getProgressPercent(user.xp),
            xpToNextLevel: XPSystem.getXPToNextLevel(user.xp),
            partiesAttended: user.partiesAttended || 0,
            friendsCount: user.friendsCount || 0,
            daysSinceJoined: this.getDaysSinceJoined(user.createdAt)
        };
    },

    /**
     * Calculate days since user joined
     */
    getDaysSinceJoined(createdAt) {
        const created = new Date(createdAt);
        const now = new Date();
        const diffTime = Math.abs(now - created);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    },

    /**
     * Get level title based on level
     */
    getLevelTitle(level) {
        if (level < 5) return 'Newcomer';
        if (level < 10) return 'Party Starter';
        if (level < 20) return 'Social Butterfly';
        if (level < 35) return 'Life of the Party';
        if (level < 50) return 'Party Legend';
        return 'Ultimate Partier';
    },

    /**
     * Animate number counting up
     */
    animateCount(element, target, duration = 1500) {
        const start = 0;
        const startTime = performance.now();

        const updateCount = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (target - start) * easeOut);

            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(updateCount);
            } else {
                element.textContent = target;
            }
        };

        requestAnimationFrame(updateCount);
    },

    /**
     * Render stats page
     */
    renderStatsPage(user) {
        const stats = this.getUserStats(user);
        const levelTitle = this.getLevelTitle(stats.level);

        return `
            <div class="stats-page">
                <div class="stats-header">
                    <h1>Your Stats</h1>
                    <p class="text-muted">Track your PartyUp journey</p>
                </div>
                
                <div class="stats-level-card">
                    <div class="stats-level-badge">${stats.level}</div>
                    <h2 class="stats-level-title gradient-text">${levelTitle}</h2>
                    ${XPSystem.renderXPMeter(user)}
                    <p class="text-muted" style="margin-top: var(--space-4); margin-bottom: 0;">
                        ${stats.xpToNextLevel} XP until next level
                    </p>
                </div>
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">🎉</div>
                        <div class="stat-value" data-count="${stats.partiesAttended}">0</div>
                        <div class="stat-label">Parties Attended</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">👥</div>
                        <div class="stat-value" data-count="${stats.friendsCount}">0</div>
                        <div class="stat-label">Friends Made</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">⭐</div>
                        <div class="stat-value" data-count="${stats.totalXP}">0</div>
                        <div class="stat-label">Total XP</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">📅</div>
                        <div class="stat-value" data-count="${stats.daysSinceJoined}">0</div>
                        <div class="stat-label">Days Active</div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Initialize stat animations after render
     */
    initAnimations() {
        setTimeout(() => {
            const statValues = document.querySelectorAll('.stat-value[data-count]');
            statValues.forEach(el => {
                const target = parseInt(el.dataset.count, 10);
                this.animateCount(el, target);
            });
        }, 500);
    }
};

// Make globally available
window.Stats = Stats;
