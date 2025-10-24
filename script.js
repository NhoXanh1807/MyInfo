// Page load animation
document.addEventListener('DOMContentLoaded', () => {
    // Add stagger animation to sections
    const sections = document.querySelectorAll('section');
    sections.forEach((section, index) => {
        section.style.animationDelay = `${index * 0.1}s`;
    });

    // Handle Facebook link with hint
    const facebookBtn = document.querySelector('.social-btn.facebook');

    if (facebookBtn) {
        // Show hint on click
        facebookBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const hint = facebookBtn.getAttribute('data-hint');

            // Create tooltip
            const tooltip = document.createElement('div');
            tooltip.className = 'hint-tooltip';
            tooltip.textContent = hint;
            tooltip.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(0, 0, 0, 0.9);
                color: white;
                padding: 1.5rem 2rem;
                border-radius: 12px;
                font-size: 1.1rem;
                z-index: 1000;
                box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
                animation: fadeIn 0.3s ease-out;
                max-width: 90%;
                text-align: center;
            `;

            // Create backdrop
            const backdrop = document.createElement('div');
            backdrop.className = 'hint-backdrop';
            backdrop.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                z-index: 999;
                animation: fadeIn 0.3s ease-out;
            `;

            // Add animation
            const style = document.createElement('style');
            style.textContent = `
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
            `;
            document.head.appendChild(style);

            // Add to page
            document.body.appendChild(backdrop);
            document.body.appendChild(tooltip);

            // Remove on click
            const removeHint = () => {
                tooltip.remove();
                backdrop.remove();
            };

            backdrop.addEventListener('click', removeHint);
            tooltip.addEventListener('click', removeHint);

            // Auto remove after 5 seconds
            setTimeout(removeHint, 5000);
        });

        // Visual feedback on hover
        facebookBtn.addEventListener('mouseenter', () => {
            const hint = document.createElement('span');
            hint.className = 'hover-hint';
            hint.textContent = '?';
            hint.style.cssText = `
                position: absolute;
                top: -8px;
                right: -8px;
                width: 24px;
                height: 24px;
                background: #ff6b6b;
                color: white;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 14px;
                font-weight: bold;
                animation: pulse 1s infinite;
            `;

            const pulseAnimation = document.createElement('style');
            pulseAnimation.textContent = `
                @keyframes pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.1); }
                }
            `;
            document.head.appendChild(pulseAnimation);

            facebookBtn.appendChild(hint);
        });

        facebookBtn.addEventListener('mouseleave', () => {
            const hint = facebookBtn.querySelector('.hover-hint');
            if (hint) hint.remove();
        });
    }

    // Add smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add particle effect on skill tags
    const tags = document.querySelectorAll('.tag');
    tags.forEach(tag => {
        tag.addEventListener('click', () => {
            tag.style.animation = 'none';
            setTimeout(() => {
                tag.style.animation = '';
            }, 10);
        });
    });

    // Console easter egg
    console.log('%c👋 Hello there!', 'font-size: 20px; font-weight: bold; color: #6366f1;');
    console.log('%cLooks like you\'re curious about how things work!', 'font-size: 14px; color: #8b5cf6;');
    console.log('%cKeep exploring and stay curious! 🚀', 'font-size: 14px; color: #ec4899;');
});

// Add intersection observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all sections
document.addEventListener('DOMContentLoaded', () => {
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        observer.observe(section);
    });
});
