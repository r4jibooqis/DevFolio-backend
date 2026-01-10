const getHeaderFrom = (headers, name) => {
    const header = headers.find(h => h.name === name)?.value;

    if (name === 'Subject') {
        return header.slice(12)
    }

    if (name === 'From') {
        const fromName = header.split('<')[0].trim()
        const fromEmail = header.split('<')[1].split('>')[0];
        return [fromName, fromEmail]
    }

    if (name === 'Date') {
        let date = new Date(header);

        // Format date
        let formattedDate = date.toLocaleDateString('en-US', {
            month: 'short',   // "Jan"
            day: 'numeric',   // "4"
            year: 'numeric'   // "2026"
        });

        // Format time
        let formattedTime = date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true      // 12-hour format
        });

        return [formattedDate, formattedTime]
    }

    return headers.find(h => h.name === name)?.value;
}

function getBody(payload) {
    if (payload.body?.data) {
        return Buffer.from(payload.body.data, 'base64').toString();
    }

    if (payload.parts) {
        for (const part of payload.parts) {
            if (part.mimeType === 'text/html' && part.body?.data) {
                return Buffer.from(part.body.data, 'base64').toString().split('\n\n')[0];
            }
            if (part.mimeType === 'text/plain' && part.body?.data) {
                return Buffer.from(part.body.data, 'base64').toString().split('\n\n')[0];
            }
        }
    }

    return null;
}

function getStatus(labels) {
    if (!labels.includes("INBOX")) return "Archived";
    if (labels.includes("UNREAD")) return "New";
    return "Read";
}

module.exports = {
    getHeaderFrom,
    getBody,
    getStatus
}