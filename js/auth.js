/* ========================================
   Authentication System (Mock)
   ======================================== */

const Auth = {
    STORAGE_KEY: 'partyup_users',
    SESSION_KEY: 'partyup_session',

    /**
     * Get all registered users
     */
    getUsers() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    },

    /**
     * Save users to storage
     */
    saveUsers(users) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
    },

    /**
     * Get current session
     */
    getSession() {
        const data = localStorage.getItem(this.SESSION_KEY);
        return data ? JSON.parse(data) : null;
    },

    /**
     * Get current logged in user
     */
    getCurrentUser() {
        const session = this.getSession();
        if (!session) return null;

        const users = this.getUsers();
        return users.find(u => u.id === session.userId) || null;
    },

    /**
     * Save current user data
     */
    saveCurrentUser() {
        const user = this.getCurrentUser();
        if (!user) return;

        const users = this.getUsers();
        const index = users.findIndex(u => u.id === user.id);
        if (index !== -1) {
            users[index] = user;
            this.saveUsers(users);
        }
    },

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return this.getCurrentUser() !== null;
    },

    /**
     * Generate avatar gradient index (1-5)
     */
    getAvatarGradient(userId) {
        return (userId.charCodeAt(0) % 5) + 1;
    },

    /**
     * Get user initials
     */
    getInitials(name) {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    },

    /**
     * Sign up a new user
     */
    signUp(name, email, password) {
        const users = this.getUsers();

        // Check if email exists
        if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
            return { success: false, error: 'Email already registered' };
        }

        // Create new user
        const newUser = {
            id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: password, // In production, this would be hashed
            xp: 0,
            partiesAttended: 0,
            friendsCount: 0,
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
        };

        users.push(newUser);
        this.saveUsers(users);

        // Auto login after signup
        this.createSession(newUser);

        // Award daily login XP
        XPSystem.awardXP(newUser, 'DAILY_LOGIN');

        return { success: true, user: newUser };
    },

    /**
     * Sign in a user
     */
    signIn(email, password) {
        const users = this.getUsers();
        const user = users.find(
            u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );

        if (!user) {
            return { success: false, error: 'Invalid email or password' };
        }

        // Update last login
        user.lastLogin = new Date().toISOString();

        // Check for daily login bonus
        const lastLogin = new Date(user.lastLoginBonus || 0);
        const today = new Date();
        if (lastLogin.toDateString() !== today.toDateString()) {
            user.lastLoginBonus = today.toISOString();
            XPSystem.awardXP(user, 'DAILY_LOGIN');
        }

        this.saveUsers(users);
        this.createSession(user);

        return { success: true, user };
    },

    /**
     * Create session
     */
    createSession(user) {
        const session = {
            userId: user.id,
            createdAt: new Date().toISOString()
        };
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    },

    /**
     * Sign out
     */
    signOut() {
        localStorage.removeItem(this.SESSION_KEY);
    },

    /**
     * Render avatar component
     */
    renderAvatar(user, size = '', showStatus = false, status = 'online') {
        const gradient = this.getAvatarGradient(user.id);
        const initials = this.getInitials(user.name);
        const sizeClass = size ? `avatar-${size}` : '';

        return `
            <div class="avatar ${sizeClass} avatar-gradient-${gradient}">
                ${initials}
                ${showStatus ? `<span class="avatar-status status-${status}"></span>` : ''}
            </div>
        `;
    }
};

// Make globally available
window.Auth = Auth;
