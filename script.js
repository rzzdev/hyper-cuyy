// Aplikasi Utama
const app = {
    settings: { darkMode: true, autoplay: false },

    init() {
        this.loadSettings();
        this.setupEventListeners();
        this.applySettingsToDOM();
        this.updateSettingsUI();
        this.initScrollAnimations(); // Animasi Scroll
    },

    loadSettings() {
        const savedTheme = localStorage.getItem('theme');
        const savedAutoplay = localStorage.getItem('autoplay');
        if (savedTheme !== null) this.settings.darkMode = savedTheme === 'dark';
        if (savedAutoplay !== null) this.settings.autoplay = savedAutoplay === 'true';
    },

    saveSettings() {
        localStorage.setItem('theme', this.settings.darkMode ? 'dark' : 'light');
        localStorage.setItem('autoplay', this.settings.autoplay);
        this.applySettingsToDOM();
    },

    applySettingsToDOM() {
        this.applyTheme();
        const allVideos = document.querySelectorAll('video');
        allVideos.forEach(video => {
            if (this.settings.autoplay) {
                video.setAttribute('autoplay', '');
                video.setAttribute('muted', '');
                video.play().catch(e => console.log("Autoplay blocked by browser policy"));
            } else {
                video.removeAttribute('autoplay');
                video.pause();
                video.removeAttribute('muted');
            }
        });
    },

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.settings.darkMode ? 'dark' : 'light');
    },

    updateSettingsUI() {
        document.getElementById('themeToggle').checked = this.settings.darkMode;
        document.getElementById('autoplayToggle').checked = this.settings.autoplay;
    },

    // --- Fitur Baru: Scroll Animation ---
    initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));
    },

    setupEventListeners() {
        // Hamburger
        const hamburger = document.getElementById('hamburgerBtn');
        const navOverlay = document.getElementById('navOverlay');
        
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navOverlay.classList.toggle('open');
        });
        
        document.addEventListener('click', (e) => {
            if (!navOverlay.contains(e.target) && !hamburger.contains(e.target) && navOverlay.classList.contains('open')) {
                hamburger.classList.remove('active');
                navOverlay.classList.remove('open');
            }
        });

        // Settings
        document.getElementById('themeToggle').addEventListener('change', (e) => {
            this.settings.darkMode = e.target.checked;
            this.saveSettings();
            this.showToast('Tema diperbarui', 'success');
        });

        document.getElementById('autoplayToggle').addEventListener('change', (e) => {
            this.settings.autoplay = e.target.checked;
            this.saveSettings();
            this.showToast('Pengaturan autoplay disimpan', 'success');
        });

        // Close Modal
        document.getElementById('settingsModal').addEventListener('click', (e) => {
            if (e.target.id === 'settingsModal') this.toggleSettings(false);
        });
    },

    switchView(viewId) {
        document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
        document.getElementById(`view-${viewId}`).classList.add('active');
        
        document.getElementById('hamburgerBtn').classList.remove('active');
        document.getElementById('navOverlay').classList.remove('open');
        
        // Update Active Nav State
        document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
        // Simple logic to highlight nav (optional)
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    toggleSettings(show) {
        const modal = document.getElementById('settingsModal');
        if (show) {
            modal.classList.add('active');
            document.getElementById('hamburgerBtn').classList.remove('active');
            document.getElementById('navOverlay').classList.remove('open');
        } else {
            modal.classList.remove('active');
        }
    },

    async downloadVideo(buttonElement) {
        const card = buttonElement.closest('.video-card');
        const title = card.querySelector('h3').innerText;
        const videoTag = card.querySelector('video');
        const sourceTag = videoTag.querySelector('source');
        const url = sourceTag.getAttribute('src');

        this.showToast(`Mengunduh ${title}...`, 'info');

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Network error');
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.mp4`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(blobUrl);
            this.showToast('Unduhan Selesai!', 'success');
        } catch (error) {
            console.error(error);
            if (url.startsWith('http')) this.showToast('Gagal mengunduh (CORS Error)', 'info');
            else this.showToast('File lokal butuh server web.', 'info');
        }
    },

    handleContactSubmit(event) {
        event.preventDefault();
        const name = document.querySelector('#contactForm input[type="text"]').value;
        this.showToast(`Terima kasih, ${name}! Pesan dikirim.`, 'success');
        document.getElementById('contactForm').reset();
    },

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        const icon = type === 'success' ? 
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>' : 
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
        
        toast.innerHTML = `${icon}<span>${message}</span>`;
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease forwards';
            toast.addEventListener('animationend', () => toast.remove());
        }, 3000);
    }
};

document.addEventListener('DOMContentLoaded', () => app.init());