/* ========================================
   Party Queue System (Mock)
   ======================================== */

const Queue = {
    state: 'idle', // idle, searching, matched
    searchStartTime: null,
    searchTimer: null,
    matchedParty: null,
    matchedActivity: null,

    // Mock user pool for queue
    MOCK_USERS: [
        { id: 'mock1', name: 'Alex Chen' },
        { id: 'mock2', name: 'Jordan Smith' },
        { id: 'mock3', name: 'Taylor Kim' },
        { id: 'mock4', name: 'Morgan Lee' },
        { id: 'mock5', name: 'Casey Brown' },
        { id: 'mock6', name: 'Riley Johnson' },
        { id: 'mock7', name: 'Quinn Davis' },
        { id: 'mock8', name: 'Avery Wilson' },
        { id: 'mock9', name: 'Jamie Garcia' },
        { id: 'mock10', name: 'Drew Martinez' }
    ],

    // Activities with images
    ACTIVITIES: [
        {
            id: 'boxing',
            title: 'Boxing Class',
            emoji: '🥊',
            image: 'assets/boxing.png',
            location: 'FitBox Gym Downtown',
            description: 'High-energy group boxing workout'
        },
        {
            id: 'dog_walk',
            title: 'Group Dog Walk',
            emoji: '🐕',
            image: 'assets/dog_walk.png',
            location: 'Central Park',
            description: 'Morning walk with fellow dog lovers'
        },
        {
            id: 'concert',
            title: 'Taylor Swift Concert',
            emoji: '🎤',
            image: 'assets/concert.png',
            location: 'Madison Square Garden',
            description: 'The Eras Tour - Group tickets!'
        },
        {
            id: 'brunch',
            title: 'Sunday Brunch',
            emoji: '🥂',
            image: 'assets/brunch.png',
            location: 'The Cozy Corner Café',
            description: 'Meet new friends over mimosas'
        },
        {
            id: 'hiking',
            title: 'Sunrise Hike',
            emoji: '🥾',
            image: 'assets/hiking.png',
            location: 'Eagle Peak Trail',
            description: 'Moderate trail with stunning views'
        }
    ],

    /**
     * Generate a random future date/time for an activity
     */
    generateActivityDateTime() {
        const now = new Date();
        // Random day 1-14 days from now
        const daysAhead = 1 + Math.floor(Math.random() * 14);
        const date = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);

        // Random hour between 8am and 8pm
        const hour = 8 + Math.floor(Math.random() * 12);
        const minute = Math.random() < 0.5 ? 0 : 30;
        date.setHours(hour, minute, 0, 0);

        return date;
    },

    /**
     * Format date for display
     */
    formatActivityDate(date) {
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    },

    /**
     * Format time for display
     */
    formatActivityTime(date) {
        return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    },

    /**
     * Pick a random activity
     */
    pickRandomActivity() {
        const index = Math.floor(Math.random() * this.ACTIVITIES.length);
        const activity = { ...this.ACTIVITIES[index] };
        activity.dateTime = this.generateActivityDateTime();
        return activity;
    },

    /**
     * Start searching for a party
     */
    startSearch(onUpdate) {
        if (this.state !== 'idle') return;

        this.state = 'searching';
        this.searchStartTime = Date.now();
        this.onUpdate = onUpdate;

        // Random search time between 5-15 seconds
        const searchDuration = 5000 + Math.random() * 10000;

        // Update timer every second
        this.searchTimer = setInterval(() => {
            if (this.onUpdate) {
                this.onUpdate(this.getSearchState());
            }
        }, 1000);

        // Match found after duration
        setTimeout(() => {
            this.matchFound();
        }, searchDuration);

        if (onUpdate) onUpdate(this.getSearchState());
    },

    /**
     * Cancel search
     */
    cancelSearch() {
        if (this.state !== 'searching') return;

        clearInterval(this.searchTimer);
        this.state = 'idle';
        this.searchStartTime = null;
        this.searchTimer = null;

        if (this.onUpdate) {
            this.onUpdate(this.getSearchState());
        }
    },

    /**
     * Match found
     */
    matchFound() {
        clearInterval(this.searchTimer);
        this.state = 'matched';

        // Generate random party (3-5 members + current user)
        const partySize = 3 + Math.floor(Math.random() * 3);
        const shuffled = [...this.MOCK_USERS].sort(() => Math.random() - 0.5);
        this.matchedParty = shuffled.slice(0, partySize - 1);

        // Pick a random activity
        this.matchedActivity = this.pickRandomActivity();

        // Award XP
        const user = Auth.getCurrentUser();
        if (user) {
            XPSystem.awardXP(user, 'JOIN_PARTY');
            user.partiesAttended = (user.partiesAttended || 0) + 1;
            Auth.saveCurrentUser();
        }

        if (this.onUpdate) {
            this.onUpdate(this.getSearchState());
        }
    },

    /**
     * Reroll - pick a new activity and party
     */
    reroll() {
        // Pick new activity and party members
        const partySize = 3 + Math.floor(Math.random() * 3);
        const shuffled = [...this.MOCK_USERS].sort(() => Math.random() - 0.5);
        this.matchedParty = shuffled.slice(0, partySize - 1);
        this.matchedActivity = this.pickRandomActivity();

        if (this.onUpdate) {
            this.onUpdate(this.getSearchState());
        }
    },

    /**
     * Accept match and reset
     */
    acceptMatch() {
        // Award completion XP
        const user = Auth.getCurrentUser();
        if (user) {
            XPSystem.awardXP(user, 'COMPLETE_PARTY');
            Auth.saveCurrentUser();
        }

        this.reset();
    },

    /**
     * Reset queue state
     */
    reset() {
        this.state = 'idle';
        this.searchStartTime = null;
        this.matchedParty = null;
        this.matchedActivity = null;
        clearInterval(this.searchTimer);
        this.searchTimer = null;

        if (this.onUpdate) {
            this.onUpdate(this.getSearchState());
        }
    },

    /**
     * Get current search state
     */
    getSearchState() {
        return {
            state: this.state,
            elapsedTime: this.searchStartTime ? Math.floor((Date.now() - this.searchStartTime) / 1000) : 0,
            matchedParty: this.matchedParty,
            matchedActivity: this.matchedActivity
        };
    },

    /**
     * Format elapsed time as MM:SS
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    },

    /**
     * Render queue page content
     */
    renderQueueContent() {
        const state = this.getSearchState();

        if (state.state === 'idle') {
            return this.renderIdleState();
        } else if (state.state === 'searching') {
            return this.renderSearchingState(state);
        } else if (state.state === 'matched') {
            return this.renderMatchedState(state);
        }
    },

    renderIdleState() {
        return `
            <div class="queue-idle">
                <div class="queue-idle-icon">🎉</div>
                <h2 class="queue-idle-title">Ready to Party?</h2>
                <p class="queue-idle-desc">Join the queue to find your crew and an awesome activity!</p>
                <button class="btn btn-primary btn-lg" onclick="Queue.startSearch(App.renderCurrentPage.bind(App))">
                    🚀 Find My Party
                </button>
            </div>
        `;
    },

    renderSearchingState(state) {
        return `
            <div class="queue-searching">
                <div class="queue-card">
                    <div class="queue-searching-animation">
                        <div class="queue-ring"></div>
                        <div class="queue-ring"></div>
                        <div class="queue-ring"></div>
                        <div class="queue-searching-icon">🔍</div>
                    </div>
                    <div class="queue-status">Finding your party...</div>
                    <div class="queue-timer">${this.formatTime(state.elapsedTime)}</div>
                    <button class="btn btn-secondary" onclick="Queue.cancelSearch()">
                        Cancel
                    </button>
                </div>
            </div>
        `;
    },

    renderMatchedState(state) {
        const user = Auth.getCurrentUser();
        const partyMembers = state.matchedParty || [];
        const activity = state.matchedActivity;

        if (!activity) return '';

        const dateStr = this.formatActivityDate(activity.dateTime);
        const timeStr = this.formatActivityTime(activity.dateTime);

        return `
            <div class="queue-match-found">
                <div class="queue-card activity-match-card">
                    <div class="activity-image-container">
                        <img src="${activity.image}" alt="${activity.title}" class="activity-image">
                        <div class="activity-emoji-badge">${activity.emoji}</div>
                    </div>
                    
                    <h2 class="gradient-text activity-title">${activity.title}</h2>
                    <p class="activity-description">${activity.description}</p>
                    
                    <div class="activity-details">
                        <div class="activity-detail">
                            <span class="activity-detail-icon">📍</span>
                            <span class="activity-detail-text">${activity.location}</span>
                        </div>
                        <div class="activity-detail">
                            <span class="activity-detail-icon">📅</span>
                            <span class="activity-detail-text">${dateStr}</span>
                        </div>
                        <div class="activity-detail">
                            <span class="activity-detail-icon">⏰</span>
                            <span class="activity-detail-text">${timeStr}</span>
                        </div>
                    </div>
                    
                    <div class="activity-party-section">
                        <p class="activity-party-label">Your Crew</p>
                        <div class="queue-avatars">
                            ${user ? Auth.renderAvatar(user) : ''}
                            ${partyMembers.map(m => `
                                <div class="avatar avatar-gradient-${(m.id.charCodeAt(4) % 5) + 1}">
                                    ${m.name.split(' ').map(n => n[0]).join('')}
                                </div>
                            `).join('')}
                        </div>
                        <p class="activity-party-names">
                            You, ${partyMembers.map(m => m.name.split(' ')[0]).join(', ')}
                        </p>
                    </div>
                    
                    <div class="activity-actions">
                        <button class="btn btn-primary btn-lg" onclick="Queue.acceptMatch(); App.navigate('dashboard')">
                            ✅ I'm In!
                        </button>
                        <button class="btn btn-secondary" onclick="Queue.reroll(); App.renderCurrentPage()">
                            🎲 Reroll
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
};

// Make globally available
window.Queue = Queue;
