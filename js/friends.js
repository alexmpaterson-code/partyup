/* ========================================
   Friends System (Mock)
   ======================================== */

const Friends = {
    STORAGE_KEY: 'partyup_friends',

    // Mock friends data
    MOCK_FRIENDS: [
        { id: 'friend1', name: 'Sophia Williams', status: 'online', statusText: 'Looking for a party!' },
        { id: 'friend2', name: 'Liam Anderson', status: 'in-party', statusText: 'In a party' },
        { id: 'friend3', name: 'Emma Thompson', status: 'online', statusText: 'Ready to hang!' },
        { id: 'friend4', name: 'Noah Martinez', status: 'away', statusText: 'Be right back' },
        { id: 'friend5', name: 'Olivia Davis', status: 'offline', statusText: 'Last seen 2h ago' },
        { id: 'friend6', name: 'Ethan Brown', status: 'online', statusText: 'Free tonight!' },
        { id: 'friend7', name: 'Ava Johnson', status: 'in-party', statusText: 'At Downtown Party' },
        { id: 'friend8', name: 'Lucas Wilson', status: 'offline', statusText: 'Last seen yesterday' }
    ],

    /**
     * Get user's friends
     */
    getFriends(userId) {
        const data = localStorage.getItem(this.STORAGE_KEY);
        const friendsMap = data ? JSON.parse(data) : {};

        // Initialize with mock friends if user has none
        if (!friendsMap[userId]) {
            // Give new users 3-5 random friends
            const numFriends = 3 + Math.floor(Math.random() * 3);
            const shuffled = [...this.MOCK_FRIENDS].sort(() => Math.random() - 0.5);
            friendsMap[userId] = shuffled.slice(0, numFriends).map(f => f.id);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(friendsMap));

            // Update user's friend count
            const user = Auth.getCurrentUser();
            if (user) {
                user.friendsCount = friendsMap[userId].length;
                Auth.saveCurrentUser();
            }
        }

        return friendsMap[userId].map(friendId => {
            return this.MOCK_FRIENDS.find(f => f.id === friendId);
        }).filter(Boolean);
    },

    /**
     * Add a friend
     */
    addFriend(userId, friendId) {
        const data = localStorage.getItem(this.STORAGE_KEY);
        const friendsMap = data ? JSON.parse(data) : {};

        if (!friendsMap[userId]) {
            friendsMap[userId] = [];
        }

        if (!friendsMap[userId].includes(friendId)) {
            friendsMap[userId].push(friendId);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(friendsMap));

            // Award XP
            const user = Auth.getCurrentUser();
            if (user) {
                user.friendsCount = friendsMap[userId].length;
                XPSystem.awardXP(user, 'ADD_FRIEND');
                Auth.saveCurrentUser();
            }

            return true;
        }
        return false;
    },

    /**
     * Get suggested friends (not yet added)
     */
    getSuggestions(userId) {
        const friends = this.getFriends(userId);
        const friendIds = friends.map(f => f.id);

        return this.MOCK_FRIENDS.filter(f => !friendIds.includes(f.id));
    },

    /**
     * Filter friends by status
     */
    filterByStatus(friends, status) {
        if (status === 'all') return friends;
        return friends.filter(f => f.status === status);
    },

    /**
     * Search friends by name
     */
    searchFriends(friends, query) {
        if (!query) return friends;
        const lowerQuery = query.toLowerCase();
        return friends.filter(f => f.name.toLowerCase().includes(lowerQuery));
    },

    /**
     * Render friend card
     */
    renderFriendCard(friend) {
        const gradient = (friend.id.charCodeAt(6) % 5) + 1;
        const initials = friend.name.split(' ').map(n => n[0]).join('');

        return `
            <div class="friend-card">
                <div class="avatar avatar-gradient-${gradient}">
                    ${initials}
                    <span class="avatar-status status-${friend.status}"></span>
                </div>
                <div class="friend-info">
                    <div class="friend-name">${friend.name}</div>
                    <div class="friend-status-text">${friend.statusText}</div>
                </div>
                <div class="friend-actions">
                    ${friend.status === 'online' ? `
                        <button class="btn btn-sm btn-primary" onclick="Friends.inviteToParty('${friend.id}')">
                            🎉 Invite
                        </button>
                    ` : ''}
                    <button class="btn btn-sm btn-ghost">💬</button>
                </div>
            </div>
        `;
    },

    /**
     * Render suggestion card
     */
    renderSuggestionCard(friend) {
        const gradient = (friend.id.charCodeAt(6) % 5) + 1;
        const initials = friend.name.split(' ').map(n => n[0]).join('');
        const user = Auth.getCurrentUser();

        return `
            <div class="friend-card">
                <div class="avatar avatar-gradient-${gradient}">
                    ${initials}
                </div>
                <div class="friend-info">
                    <div class="friend-name">${friend.name}</div>
                    <div class="friend-status-text">Suggested friend</div>
                </div>
                <div class="friend-actions">
                    <button class="btn btn-sm btn-secondary" onclick="Friends.addFriend('${user?.id}', '${friend.id}'); App.renderCurrentPage()">
                        ➕ Add
                    </button>
                </div>
            </div>
        `;
    },

    /**
     * Invite friend to party (mock)
     */
    inviteToParty(friendId) {
        const friend = this.MOCK_FRIENDS.find(f => f.id === friendId);
        if (friend) {
            alert(`Invite sent to ${friend.name}! 🎉`);
        }
    }
};

// Make globally available
window.Friends = Friends;
