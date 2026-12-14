const validateEmailJSKeys = (emailjsConfig) => {
    const errors = {};

    const publicKey = emailjsConfig.public_key?.trim();
    const private_key = emailjsConfig.private_key?.trim();
    const serviceKey = emailjsConfig.service_key?.trim();
    const templateKey = emailjsConfig.template_key?.trim();

    // Public Key validation
    if (!publicKey) {
        errors.public_key = "Public key is required";
    } else if (publicKey.length < 10 || publicKey.length > 30) {
        errors.public_key = "Public key appears to be invalid";
    } else if (!/^[a-zA-Z0-9_-]+$/.test(publicKey)) {
        errors.public_key = "Public key contains invalid characters";
    }

    // Public Key validation
    if (!private_key) {
        errors.private_key = "Public key is required";
    } else if (private_key.length < 10 || private_key.length > 30) {
        errors.private_key = "Public key appears to be invalid";
    } else if (!/^[a-zA-Z0-9_-]+$/.test(private_key)) {
        errors.private_key = "Public key contains invalid characters";
    }

    // Service Key validation
    if (!serviceKey) {
        errors.service_key = "Service key is required";
    } else if (!serviceKey.startsWith("service_")) {
        errors.service_key = "Service key must start with 'service_'";
    } else if (serviceKey.length < 15 || serviceKey.length > 40) {
        errors.service_key = "Service key appears to be invalid";
    } else if (!/^service_[a-zA-Z0-9_-]+$/.test(serviceKey)) {
        errors.service_key = "Service key contains invalid characters";
    }

    // Template Key validation
    if (!templateKey) {
        errors.template_key = "Template key is required";
    } else if (!templateKey.startsWith("template_")) {
        errors.template_key = "Template key must start with 'template_'";
    } else if (templateKey.length < 15 || templateKey.length > 40) {
        errors.template_key = "Template key appears to be invalid";
    } else if (!/^template_[a-zA-Z0-9_-]+$/.test(templateKey)) {
        errors.template_key = "Template key contains invalid characters";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

module.exports = { validateEmailJSKeys }