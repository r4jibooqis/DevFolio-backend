function isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email.trim());
}

function validateUsername(username) {
    if (!username || typeof username !== 'string') {
        return "Username is required";
    }

    const trimmedUsername = username.trim();

    if (trimmedUsername.length < 8) {
        return "Username must be at least 3 characters long";
    }

    if (trimmedUsername.length > 20) {
        return "Username must be no more than 20 characters long";
    }

    // Allow letters, numbers, underscores, and hyphens
    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!usernameRegex.test(trimmedUsername)) {
        return "Username can only contain letters, numbers, underscores, and hyphens";
    }

    return null; // No error
}

function validateEmail(email) {
    if (!email || typeof email !== 'string') {
        return "Email is required";
    }

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
        return "Email is required";
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmedEmail)) {
        return "Please enter a valid email address";
    }

    return null; // No error
}

function validatePassword(password) {
    if (!password || typeof password !== 'string') {
        return "Password is required";
    }

    if (password.length < 10) {
        return "Password must be at least 10 characters long";
    }

    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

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
}

module.exports = {
    isValidEmail,
    validateUsername,
    validateEmail,
    validatePassword
};