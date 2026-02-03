/* ========================================
   Main Application Logic
   ======================================== */

const App = {
    currentPage: 'auth',
    friendsFilter: 'all',
    friendsSearch: '',

    /**
     * Initialize the app
     */
    init() {
        // Check authentication status
        if (Auth.isAuthenticated()) {
            this.currentPage = 'dashboard';
        } else {
            this.currentPage = 'auth';
        }

        this.render();
    },

    /**
     * Navigate to a page
     */
    navigate(page) {
        this.currentPage = page;
        this.render();
    },

    /**
     * Main render function
     */
    render() {
        const app = document.getElementById('app');

        if (this.currentPage === 'auth') {
            app.innerHTML = this.renderAuthPage();
            this.initAuthPage();
        } else {
            app.innerHTML = `
                ${this.renderPageContent()}
                ${this.renderNavigation()}
            `;
            this.initCurrentPage();
        }
    },

    /**
     * Render current page content only (for updates)
     */
    renderCurrentPage() {
        const app = document.getElementById('app');
        const nav = app.querySelector('.nav');

        // Remove existing content except nav
        const content = app.querySelector('.dashboard-page, .queue-page, .friends-page, .stats-page');
        if (content) {
            content.remove();
        }

        // Insert new content before nav
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = this.renderPageContent();
        if (nav) {
            app.insertBefore(tempDiv.firstElementChild, nav);
        } else {
            app.innerHTML = `
                ${this.renderPageContent()}
                ${this.renderNavigation()}
            `;
        }

        this.initCurrentPage();
    },

    /**
     * Render page content based on current page
     */
    renderPageContent() {
        switch (this.currentPage) {
            case 'dashboard':
                return this.renderDashboard();
            case 'queue':
                return this.renderQueuePage();
            case 'friends':
                return this.renderFriendsPage();
            case 'stats':
                return this.renderStatsPage();
            default:
                return this.renderDashboard();
        }
    },

    /**
     * Initialize current page
     */
    initCurrentPage() {
        if (this.currentPage === 'stats') {
            Stats.initAnimations();
        }
    },

    // ========================================
    // Auth Page
    // ========================================

    authMode: 'signin',

    renderAuthPage() {
        return `
            <div class="auth-page">
                <div class="auth-container">
                    <div class="auth-header">
                        <h1 class="auth-logo gradient-text">PartyUp</h1>
                        <p class="auth-tagline">Find your crew. Join the party.</p>
                    </div>
                    
                    <div class="auth-card">
                        <div class="auth-tabs">
                            <button class="auth-tab ${this.authMode === 'signin' ? 'active' : ''}" data-mode="signin">
                                Sign In
                            </button>
                            <button class="auth-tab ${this.authMode === 'signup' ? 'active' : ''}" data-mode="signup">
                                Sign Up
                            </button>
                        </div>
                        
                        <form class="auth-form" id="authForm">
                            ${this.authMode === 'signup' ? `
                                <div class="input-group">
                                    <label class="input-label" for="name">Full Name</label>
                                    <input type="text" id="name" class="input" placeholder="Enter your name" required>
                                </div>
                            ` : ''}
                            
                            <div class="input-group">
                                <label class="input-label" for="email">Email</label>
                                <input type="email" id="email" class="input" placeholder="you@example.com" required>
                            </div>
                            
                            <div class="input-group">
                                <label class="input-label" for="password">Password</label>
                                <input type="password" id="password" class="input" placeholder="••••••••" required minlength="4">
                            </div>
                            
                            <div id="authError" class="error-message" style="display: none;"></div>
                            
                            <button type="submit" class="btn btn-primary btn-lg auth-submit">
                                ${this.authMode === 'signin' ? 'Sign In' : 'Create Account'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        `;
    },

    initAuthPage() {
        // Tab switching
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.authMode = tab.dataset.mode;
                this.render();
            });
        });

        // Form submission
        const form = document.getElementById('authForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAuth();
        });
    },

    handleAuth() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorEl = document.getElementById('authError');

        let result;

        if (this.authMode === 'signup') {
            const name = document.getElementById('name').value;
            result = Auth.signUp(name, email, password);
        } else {
            result = Auth.signIn(email, password);
        }

        if (result.success) {
            this.currentPage = 'dashboard';
            this.render();
        } else {
            errorEl.textContent = result.error;
            errorEl.style.display = 'block';
        }
    },

    // ========================================
    // Dashboard Page
    // ========================================

    renderDashboard() {
        const user = Auth.getCurrentUser();
        if (!user) return '';

        const firstName = user.name.split(' ')[0];

        return `
            <div class="dashboard-page">
                <div class="dashboard-header">
                    ${Auth.renderAvatar(user, 'xl', true, 'online')}
                    <div class="dashboard-user-info">
                        <h1 class="dashboard-greeting">Hey, <span class="gradient-text">${firstName}</span>!</h1>
                        <p class="dashboard-welcome-text">Ready to find your party?</p>
                    </div>
                </div>
                
                <div class="dashboard-xp">
                    ${XPSystem.renderXPMeter(user)}
                </div>
                
                <div class="dashboard-actions">
                    <div class="action-card" onclick="App.navigate('queue')">
                        <div class="action-card-icon">🎉</div>
                        <h3 class="action-card-title">Join Queue</h3>
                        <p class="action-card-desc">Find your party now</p>
                    </div>
                    
                    <div class="action-card" onclick="App.navigate('friends')">
                        <div class="action-card-icon">👥</div>
                        <h3 class="action-card-title">Friends</h3>
                        <p class="action-card-desc">${user.friendsCount || 0} connections</p>
                    </div>
                    
                    <div class="action-card" onclick="App.navigate('stats')">
                        <div class="action-card-icon">📊</div>
                        <h3 class="action-card-title">Stats</h3>
                        <p class="action-card-desc">Track your journey</p>
                    </div>
                </div>
                
                <div class="dashboard-activity">
                    <h2 class="section-title">📌 Recent Activity</h2>
                    <div class="activity-list">
                        ${this.renderRecentActivity(user)}
                    </div>
                </div>
            </div>
        `;
    },

    renderRecentActivity(user) {
        const activities = [];

        if (user.partiesAttended > 0) {
            activities.push({
                icon: '🎉',
                text: `Joined ${user.partiesAttended} ${user.partiesAttended === 1 ? 'party' : 'parties'}`,
                time: 'Recently'
            });
        }

        if (user.friendsCount > 0) {
            activities.push({
                icon: '👥',
                text: `Made ${user.friendsCount} new ${user.friendsCount === 1 ? 'friend' : 'friends'}`,
                time: 'This week'
            });
        }

        activities.push({
            icon: '⭐',
            text: `Earned ${user.xp} XP`,
            time: 'Total'
        });

        activities.push({
            icon: '🚀',
            text: 'Joined PartyUp',
            time: new Date(user.createdAt).toLocaleDateString()
        });

        return activities.map(a => `
            <div class="activity-item">
                <div class="activity-icon">${a.icon}</div>
                <div class="activity-content">
                    <p class="activity-text">${a.text}</p>
                    <span class="activity-time">${a.time}</span>
                </div>
            </div>
        `).join('');
    },

    // ========================================
    // Queue Page
    // ========================================

    renderQueuePage() {
        return `
            <div class="queue-page">
                <div class="queue-header">
                    <h1>Party <span class="gradient-text">Queue</span></h1>
                    <p class="text-muted">Get matched with awesome people</p>
                </div>
                
                <div class="queue-content">
                    ${Queue.renderQueueContent()}
                </div>
            </div>
        `;
    },

    // ========================================
    // Friends Page
    // ========================================

    renderFriendsPage() {
        const user = Auth.getCurrentUser();
        if (!user) return '';

        let friends = Friends.getFriends(user.id);
        friends = Friends.searchFriends(friends, this.friendsSearch);
        friends = Friends.filterByStatus(friends, this.friendsFilter);

        const suggestions = Friends.getSuggestions(user.id);

        const onlineCount = Friends.getFriends(user.id).filter(f => f.status === 'online').length;

        return `
            <div class="friends-page">
                <div class="friends-header">
                    <div>
                        <h1>Friends</h1>
                        <p class="text-muted">${onlineCount} online now</p>
                    </div>
                </div>
                
                <div class="friends-search">
                    <input 
                        type="text" 
                        class="input" 
                        placeholder="🔍 Search friends..."
                        value="${this.friendsSearch}"
                        oninput="App.friendsSearch = this.value; App.renderCurrentPage()"
                    >
                </div>
                
                <div class="friends-tabs">
                    <button class="friends-tab ${this.friendsFilter === 'all' ? 'active' : ''}" 
                            onclick="App.friendsFilter = 'all'; App.renderCurrentPage()">
                        All
                    </button>
                    <button class="friends-tab ${this.friendsFilter === 'online' ? 'active' : ''}"
                            onclick="App.friendsFilter = 'online'; App.renderCurrentPage()">
                        Online
                    </button>
                    <button class="friends-tab ${this.friendsFilter === 'in-party' ? 'active' : ''}"
                            onclick="App.friendsFilter = 'in-party'; App.renderCurrentPage()">
                        In Party
                    </button>
                </div>
                
                <div class="friends-list">
                    ${friends.length > 0 ? friends.map(f => Friends.renderFriendCard(f)).join('') : `
                        <div class="empty-state">
                            <div class="empty-state-icon">👥</div>
                            <h3 class="empty-state-title">No friends found</h3>
                            <p class="empty-state-desc">Try adjusting your search or filter</p>
                        </div>
                    `}
                </div>
                
                ${suggestions.length > 0 ? `
                    <h2 class="section-title" style="margin-top: var(--space-8);">✨ Suggested Friends</h2>
                    <div class="friends-list">
                        ${suggestions.slice(0, 3).map(f => Friends.renderSuggestionCard(f)).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    },

    // ========================================
    // Stats Page
    // ========================================

    renderStatsPage() {
        const user = Auth.getCurrentUser();
        if (!user) return '';

        return Stats.renderStatsPage(user);
    },

    // ========================================
    // Navigation
    // ========================================

    renderNavigation() {
        return `
            <nav class="nav">
                <ul class="nav-list">
                    <li class="nav-item">
                        <a href="#" class="nav-link ${this.currentPage === 'dashboard' ? 'active' : ''}" 
                           onclick="event.preventDefault(); App.navigate('dashboard')">
                            <span class="nav-icon">🏠</span>
                            <span class="nav-text">Home</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a href="#" class="nav-link ${this.currentPage === 'queue' ? 'active' : ''}"
                           onclick="event.preventDefault(); App.navigate('queue')">
                            <span class="nav-icon">🎉</span>
                            <span class="nav-text">Queue</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a href="#" class="nav-link ${this.currentPage === 'friends' ? 'active' : ''}"
                           onclick="event.preventDefault(); App.navigate('friends')">
                            <span class="nav-icon">👥</span>
                            <span class="nav-text">Friends</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a href="#" class="nav-link ${this.currentPage === 'stats' ? 'active' : ''}"
                           onclick="event.preventDefault(); App.navigate('stats')">
                            <span class="nav-icon">📊</span>
                            <span class="nav-text">Stats</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a href="#" class="nav-link"
                           onclick="event.preventDefault(); Auth.signOut(); App.currentPage = 'auth'; App.render()">
                            <span class="nav-icon">🚪</span>
                            <span class="nav-text">Logout</span>
                        </a>
                    </li>
                </ul>
            </nav>
        `;
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Make globally available
window.App = App;
