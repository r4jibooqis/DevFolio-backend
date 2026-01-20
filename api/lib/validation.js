function isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email.trim());
}

function validatePassword(password) {
    const minLength = 10;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (password.length < minLength) {
        return "Password must be at least 10 characters long";
    }
    if (!hasUpperCase || !hasLowerCase) {
        return "Password must include both uppercase and lowercase letters";
    }
    if (!hasNumbers) {
        return "Password must include at least one number";
    }
    if (!hasSpecial) {
        return "Password must include at least one special character";
    }
    return null; // No error
};

module.exports = {
    isValidEmail,
    validatePassword
};