// ==========================================
// CADASTRO.JS - API COMPLETA
// ==========================================

const API_CONFIG = {
    USE_MOCK_API: true,
    REAL_API: {
        BASE_URL: 'https://sua-api.com/api',
        REGISTER: '/register',
        CHECK_USERNAME: '/check-username',
        COURSES: '/courses'
    }
};

const elements = {
    form: document.getElementById('registerForm'),
    firstName: document.getElementById('firstName'),
    lastName: document.getElementById('lastName'),
    email: document.getElementById('email'),
    username: document.getElementById('username'),
    password: document.getElementById('password'),
    confirmPassword: document.getElementById('confirmPassword'),
    courseSelect: document.getElementById('courseSelect'),
    semester: document.getElementById('semester'),
    acceptTerms: document.getElementById('acceptTerms'),
    registerBtn: document.getElementById('registerBtn'),
    errorMessage: document.getElementById('errorMessage'),
    errorText: document.getElementById('errorText'),
    successMessage: document.getElementById('successMessage'),
    successText: document.getElementById('successText')
};

let registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');

document.addEventListener('DOMContentLoaded', () => {
    loadCourses();
    initEventListeners();
    setupPasswordStrength();
    if (elements.firstName) elements.firstName.focus();
});

async function loadCourses() {
    if (!elements.courseSelect) return;
    
    try {
        if (API_CONFIG.USE_MOCK_API) {
            const mockCourses = ['biomedicina', 'enfermagem', 'psicologia', 'civil', 'administracao', 'contabilidade', 'direito'];
            elements.courseSelect.innerHTML = '<option value="">Selecione seu curso</option>' +
                mockCourses.map(c => `<option value="${c}">${c.toUpperCase()}</option>`).join('');
        } else {
            const response = await fetch(`${API_CONFIG.REAL_API.BASE_URL}${API_CONFIG.REAL_API.COURSES}`);
            const courses = await response.json();
            elements.courseSelect.innerHTML = '<option value="">Selecione seu curso</option>' +
                courses.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
        }
    } catch (error) {
        console.error('Erro ao carregar cursos:', error);
    }
}

function initEventListeners() {
    elements.form.addEventListener('submit', handleRegister);
    elements.password.addEventListener('input', () => checkPasswordStrength(elements.password.value));
    
    elements.confirmPassword.addEventListener('input', () => {
        const match = elements.password.value === elements.confirmPassword.value;
        elements.confirmPassword.style.borderColor = match ? '#10b981' : '#dc2626';
    });
    
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = document.getElementById(btn.getAttribute('data-target'));
            target.type = target.type === 'password' ? 'text' : 'password';
            btn.textContent = target.type === 'password' ? '👁️' : '🙈';
        });
    });
}

function checkPasswordStrength(password) {
    let strength = 0;
    if (password.length >= 3) strength = 1;
    if (password.length >= 6) strength = 2;
    if (password.length >= 8 && /[A-Z]/.test(password)) strength = 3;
    if (password.length >= 10 && /[A-Z]/.test(password) && /[0-9]/.test(password)) strength = 4;
    
    const bars = document.querySelectorAll('.strength-bar');
    bars.forEach((bar, i) => {
        bar.classList.remove('weak', 'medium', 'strong', 'very-strong');
        if (i < strength) {
            if (strength === 1) bar.classList.add('weak');
            else if (strength === 2) bar.classList.add('medium');
            else if (strength === 3) bar.classList.add('strong');
            else if (strength === 4) bar.classList.add('very-strong');
        }
    });
}

function validateForm() {
    const firstName = elements.firstName.value.trim();
    const lastName = elements.lastName.value.trim();
    const email = elements.email.value.trim();
    const username = elements.username.value.trim();
    const password = elements.password.value;
    const confirmPassword = elements.confirmPassword.value;
    const course = elements.courseSelect.value;
    const semester = elements.semester.value;
    const acceptTerms = elements.acceptTerms.checked;
    
    if (!firstName || firstName.length < 2) {
        showError('Nome deve ter pelo menos 2 caracteres');
        elements.firstName.focus();
        return false;
    }
    if (!lastName) {
        showError('Digite seu sobrenome');
        elements.lastName.focus();
        return false;
    }
    if (!email || !email.includes('@')) {
        showError('Digite um e-mail válido');
        elements.email.focus();
        return false;
    }
    if (!username || username.length < 3) {
        showError('Usuário deve ter pelo menos 3 caracteres');
        elements.username.focus();
        return false;
    }
    if (registeredUsers.some(u => u.username === username)) {
        showError('Este usuário já existe!');
        elements.username.focus();
        return false;
    }
    if (!password || password.length < 3) {
        showError('Senha deve ter pelo menos 3 caracteres');
        elements.password.focus();
        return false;
    }
    if (password !== confirmPassword) {
        showError('As senhas não coincidem');
        elements.confirmPassword.focus();
        return false;
    }
    if (!course) {
        showError('Selecione seu curso');
        elements.courseSelect.focus();
        return false;
    }
    if (!semester) {
        showError('Selecione seu período');
        elements.semester.focus();
        return false;
    }
    if (!acceptTerms) {
        showError('Aceite os Termos de Uso');
        return false;
    }
    return true;
}

async function handleRegister(event) {
    event.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
        if (API_CONFIG.USE_MOCK_API) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const userData = {
                id: Date.now(),
                firstName: elements.firstName.value.trim(),
                lastName: elements.lastName.value.trim(),
                fullName: `${elements.firstName.value.trim()} ${elements.lastName.value.trim()}`,
                email: elements.email.value.trim(),
                username: elements.username.value.trim(),
                password: elements.password.value,
                course: elements.courseSelect.value,
                courseName: elements.courseSelect.options[elements.courseSelect.selectedIndex]?.text,
                semester: elements.semester.value,
                semesterName: elements.semester.options[elements.semester.selectedIndex]?.text,
                createdAt: new Date().toISOString(),
                progress: { totalProgress: 0 }
            };
            
            registeredUsers.push(userData);
            localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
            
            showSuccess(`Cadastro realizado! Bem-vindo(a) ${userData.firstName}!`);
            setTimeout(() => { window.location.href = 'login.html'; }, 2000);
        } else {
            const response = await fetch(`${API_CONFIG.REAL_API.BASE_URL}${API_CONFIG.REAL_API.REGISTER}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    firstName: elements.firstName.value.trim(),
                    lastName: elements.lastName.value.trim(),
                    email: elements.email.value.trim(),
                    username: elements.username.value.trim(),
                    password: elements.password.value,
                    course: elements.courseSelect.value,
                    semester: elements.semester.value
                })
            });
            const data = await response.json();
            if (response.ok) {
                showSuccess(data.message);
                setTimeout(() => { window.location.href = 'login.html'; }, 2000);
            } else {
                showError(data.message);
            }
        }
    } catch (error) {
        showError('Erro de conexão. Tente novamente.');
    } finally {
        setLoading(false);
    }
}

function setupPasswordStrength() {
    elements.password.addEventListener('input', (e) => checkPasswordStrength(e.target.value));
}

function showError(message) {
    elements.errorText.textContent = message;
    elements.errorMessage.classList.add('show');
    elements.successMessage.classList.remove('show');
    setTimeout(() => elements.errorMessage.classList.remove('show'), 4000);
}

function showSuccess(message) {
    elements.successText.textContent = message;
    elements.successMessage.classList.add('show');
    elements.errorMessage.classList.remove('show');
}

function setLoading(isLoading) {
    if (isLoading) {
        elements.registerBtn.innerHTML = 'Criando conta <span class="loading"></span>';
        elements.registerBtn.disabled = true;
    } else {
        elements.registerBtn.innerHTML = 'Criar conta';
        elements.registerBtn.disabled = false;
    }
}