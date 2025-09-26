// EmailJS Configuration - USE YOUR ACTUAL CREDENTIALS!
const EMAILJS_CONFIG = {
    SERVICE_ID: 'service_1zfrofm',      // Replace with your Service ID from Email Services
    PUBLIC_KEY: 'EVmC4mQowM71GbSAT'          // Your Public Key (you already have this)
};

// Template IDs - Replace with your actual Template IDs from EmailJS
const TEMPLATE_IDS = {
    SCHOOL_CONFIRMATION: 'template_dx8xqhc',    // Replace with school confirmation template ID
    ADMIN_NOTIFICATION: 'template_24myqhq'       // Replace with admin notification template ID
};

// Scroll to registration form
function scrollToForm() {
    document.getElementById('registration').scrollIntoView({
        behavior: 'smooth'
    });
}

// Close success message
function closeSuccessMessage() {
    document.getElementById('successMessage').classList.add('hidden');
    document.getElementById('registrationForm').reset();
}

// Get all registrations from localStorage
function getRegistrations() {
    const registrations = localStorage.getItem('schoolRegistrations');
    return registrations ? JSON.parse(registrations) : [];
}

// Save registration to localStorage
function saveRegistration(formData) {
    const registrations = getRegistrations();
    formData.id = Date.now(); // Unique ID
    formData.registrationDate = new Date().toLocaleString('en-NG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    registrations.push(formData);
    localStorage.setItem('schoolRegistrations', JSON.stringify(registrations));
    return formData;
}

// Form submission handler
document.getElementById('registrationForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form data
    const formData = {
        schoolName: document.getElementById('schoolName').value.trim(),
        schoolType: document.getElementById('schoolType').value,
        address: document.getElementById('address').value.trim(),
        contactPerson: document.getElementById('contactPerson').value.trim(),
        position: document.getElementById('position').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        studentsNumber: document.getElementById('studentsNumber').value,
        preferredDate: document.getElementById('preferredDate').value,
        additionalInfo: document.getElementById('additionalInfo').value.trim()
    };
    
    // Basic validation
    if (!validateForm(formData)) {
        return;
    }
    
    // Show loading state
    const submitBtn = document.querySelector('.submit-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    submitBtn.disabled = true;
    
    // Save to localStorage
    const savedData = saveRegistration(formData);
    
    // Send real emails
    sendEmails(savedData)
        .then(() => {
            // Show success message
            document.getElementById('successMessage').classList.remove('hidden');
            
            // Scroll to top to see success message
            window.scrollTo({ top: 0, behavior: 'smooth' });
        })
        .catch((error) => {
            console.error('Email sending failed:', error);
            // Still show success but with warning
            document.getElementById('successMessage').classList.remove('hidden');
            document.querySelector('.message-content h3').innerHTML = 'Registration Successful! <small style="color: #e74c3c;">(Email confirmation pending)</small>';
            document.querySelector('.message-content p').textContent = 'Thank you for registering your school. There was a temporary issue with email confirmation, but we have received your registration and will contact you shortly.';
        })
        .finally(() => {
            // Reset button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
});

// Real email sending function with EmailJS
function sendEmails(formData) {
    return new Promise((resolve, reject) => {
        // Check if EmailJS is loaded
        if (typeof emailjs === 'undefined') {
            reject('EmailJS not loaded');
            return;
        }
        
        // Initialize EmailJS with your Public Key
        emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
        
        // Send email to school (confirmation)
        const schoolEmailParams = {
            to_email: formData.email,
            contact_person: formData.contactPerson,
            school_name: formData.schoolName,
            position: formData.position,
            school_type: formData.schoolType === 'primary' ? 'Primary School' : 'Secondary School',
            preferred_date: formData.preferredDate,
            students_number: formData.studentsNumber,
            school_address: formData.address,
            phone_number: formData.phone,
            additional_info: formData.additionalInfo || 'None provided',
            registration_date: formData.registrationDate
        };
        
        // Send email to admin (notification) - CHANGE THIS EMAIL TO YOURS!
        const adminEmailParams = {
            to_email: 'techproinstitutenigeria@gmail.com', // ⚠️ CHANGE TO YOUR EMAIL!
            school_name: formData.schoolName,
            contact_person: formData.contactPerson,
            position: formData.position,
            school_type: formData.schoolType === 'primary' ? 'Primary School' : 'Secondary School',
            email: formData.email,
            phone: formData.phone,
            preferred_date: formData.preferredDate,
            students_number: formData.studentsNumber,
            school_address: formData.address,
            additional_info: formData.additionalInfo || 'None provided',
            registration_date: formData.registrationDate
        };
        
        console.log('Sending emails with params:', {
            school: schoolEmailParams,
            admin: adminEmailParams
        });
        
        // Send both emails
        Promise.all([
            emailjs.send(
                EMAILJS_CONFIG.SERVICE_ID, 
                TEMPLATE_IDS.SCHOOL_CONFIRMATION, 
                schoolEmailParams
            ),
            emailjs.send(
                EMAILJS_CONFIG.SERVICE_ID, 
                TEMPLATE_IDS.ADMIN_NOTIFICATION, 
                adminEmailParams
            )
        ])
        .then((results) => {
            console.log('✅ Emails sent successfully:', results);
            resolve(results);
        })
        .catch((error) => {
            console.error('❌ Email sending failed:', error);
            reject(error);
        });
    });
}

// Form validation
function validateForm(formData) {
    // Check required fields
    const required = ['schoolName', 'schoolType', 'address', 'contactPerson', 'position', 'email', 'phone', 'studentsNumber', 'preferredDate'];
    for (let field of required) {
        if (!formData[field]) {
            alert(`Please fill in the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()} field.`);
            document.getElementById(field).focus();
            return false;
        }
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
        alert('Please enter a valid email address.');
        document.getElementById('email').focus();
        return false;
    }
    
    // Phone validation
    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 11) {
        alert('Please enter a valid 11-digit Nigerian phone number.');
        document.getElementById('phone').focus();
        return false;
    }
    
    return true;
}

// Real-time form validation
document.querySelectorAll('input, select, textarea').forEach(element => {
    element.addEventListener('blur', function() {
        if (this.hasAttribute('required') && !this.value) {
            this.style.borderColor = '#e74c3c';
            this.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.1)';
        } else {
            this.style.borderColor = '#27ae60';
            this.style.boxShadow = '0 0 0 3px rgba(39, 174, 96, 0.1)';
        }
    });
    
    element.addEventListener('input', function() {
        this.style.borderColor = '#667eea';
        this.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
    });
});

// Date validation
document.getElementById('preferredDate').addEventListener('focus', function() {
    const today = new Date().toISOString().split('T')[0];
    this.min = today;
});

// Load EmailJS library
function loadEmailJS() {
    // Check if already loaded
    if (typeof emailjs !== 'undefined') {
        emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
        return;
    }
    
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
    script.onload = function() {
        console.log('✅ EmailJS loaded successfully');
        emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
    };
    script.onerror = function() {
        console.log('❌ EmailJS failed to load');
    };
    document.head.appendChild(script);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    const dateField = document.getElementById('preferredDate');
    if (dateField) {
        const today = new Date().toISOString().split('T')[0];
        dateField.min = today;
    }
    
    // Load EmailJS
    loadEmailJS();
});