// multer for store image file
const multer = require('multer');

const uploadImage = (folderName) => {
    const storage = multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, `public/images/${folderName}`);
        },
        filename: (req, file, cb) => {
            const uniqueName = Date.now() + '-' + file.originalname;
            cb(null, uniqueName);
        }
    });
    const upload = multer({ storage })

    return upload;
}

module.exports = uploadImage