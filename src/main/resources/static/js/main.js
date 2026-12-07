document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initComingSoonLinks();
});

/**
 * Persists and toggles between light and dark themes.
 */
function initThemeToggle() {
    const toggleBtn = document.getElementById('themeToggleBtn');
    const toggleIcon = document.getElementById('themeToggleIcon');
    if (!toggleBtn || !toggleIcon) {
        return;
    }

    const savedTheme = localStorage.getItem('lib-theme') || 'light';
    applyTheme(savedTheme, toggleIcon);

    toggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme, toggleIcon);
        localStorage.setItem('lib-theme', nextTheme);
    });
}

function applyTheme(theme, iconElement) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        iconElement.classList.remove('bi-sun-fill');
        iconElement.classList.add('bi-moon-stars-fill');
    } else {
        document.documentElement.removeAttribute('data-theme');
        iconElement.classList.remove('bi-moon-stars-fill');
        iconElement.classList.add('bi-sun-fill');
    }
}

/**
 * Shows a friendly toast for navigation links whose pages will be built in upcoming steps.
 */
function initComingSoonLinks() {
    const toastEl = document.getElementById('comingSoonToast');
    const toastMsgEl = document.getElementById('comingSoonToastMessage');
    if (!toastEl || !toastMsgEl || typeof bootstrap === 'undefined') {
        return;
    }

    const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2600 });

    document.querySelectorAll('[data-coming-soon]').forEach((link) => {
        link.addEventListener('click', (event) => {
            const label = link.getAttribute('data-coming-soon') || 'This module';
            const href = link.getAttribute('href');
            if (href && href.startsWith('#') && href !== '#features') {
                event.preventDefault();
            }
            toastMsgEl.textContent = `${label} page will be added in the next feature step.`;
            toast.show();
        });
    });
}
