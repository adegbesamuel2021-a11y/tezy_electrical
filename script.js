// script.js

document.addEventListener('DOMContentLoaded', () => {

    // --- Smooth Scrolling for Anchor Links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // --- Navbar Styling on Scroll ---
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1)';
            navbar.style.padding = '0.5rem 0';
        } else {
            navbar.style.boxShadow = 'none';
            navbar.style.padding = '0';
        }
    });

    // --- Form Submission Logic ---
    const form = document.getElementById('serviceForm');
    const formMessage = document.getElementById('formMessage');
    const submitBtn = document.getElementById('submitBtn');

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Get form data
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                location: document.getElementById('location').value,
                service: document.getElementById('service').value,
                message: document.getElementById('message').value
            };

            // Loading state
            submitBtn.textContent = 'Submitting...';
            submitBtn.disabled = true;
            formMessage.textContent = '';
            formMessage.className = 'form-message';

            try {
                // Send request to backend
                const response = await fetch('/api/request-service', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                const data = await response.json();

                if (response.ok) {
                    // Success
                    formMessage.textContent = data.message || 'Request submitted successfully! We will contact you soon.';
                    formMessage.classList.add('success');
                    form.reset();
                } else {
                    // Server error
                    formMessage.textContent = data.message || 'Failed to submit request. Please try again.';
                    formMessage.classList.add('error');
                }
            } catch (error) {
                // Network error
                console.error('Error submitting form:', error);
                formMessage.textContent = 'Network error. Please try calling us instead.';
                formMessage.classList.add('error');
            } finally {
                // Reset button state
                submitBtn.textContent = 'Submit Request';
                submitBtn.disabled = false;
            }
        });
    }
});
