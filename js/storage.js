const AppStorage = {
  PREFIX: 'pracSlate_',

  saveSettings(settings) {
    try { localStorage.setItem(this.PREFIX + 'settings', JSON.stringify(settings)); } catch (e) {}
  },
  loadSettings() {
    try { 
      const data = localStorage.getItem(this.PREFIX + 'settings'); 
      return data ? JSON.parse(data) : null; 
    } catch (e) { return null; }
  },

  // --- NEW: VIEW MEMORY ---
  saveView(viewName) {
    try { localStorage.setItem(this.PREFIX + 'view', viewName); } catch (e) {}
  },
  loadView() {
    try { return localStorage.getItem(this.PREFIX + 'view'); } catch (e) { return null; }
  },

  // --- NEW: SESSION MEMORY ---
  saveSession(sessionData) {
    try { localStorage.setItem(this.PREFIX + 'session', JSON.stringify(sessionData)); } catch (e) {}
  },
  loadSession() {
    try { 
      const data = localStorage.getItem(this.PREFIX + 'session'); 
      return data ? JSON.parse(data) : null; 
    } catch (e) { return null; }
  },
  clearSession() {
    try { localStorage.removeItem(this.PREFIX + 'session'); } catch (e) {}
  },

  // --- NEW: STOPWATCH MEMORY ---
  saveStopwatch(data) {
    try { localStorage.setItem(this.PREFIX + 'stopwatch', JSON.stringify(data)); } catch (e) {}
  },
  loadStopwatch() {
    try { 
      const data = localStorage.getItem(this.PREFIX + 'stopwatch'); 
      return data ? JSON.parse(data) : null; 
    } catch (e) { return null; }
  },
  clearStopwatch() {
    try { localStorage.removeItem(this.PREFIX + 'stopwatch'); } catch (e) {}
  }
};