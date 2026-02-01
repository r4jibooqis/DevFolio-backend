const multer = require('multer')

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        console.log(file)
        if (!file.mimetype.startsWith('image/') && !file.mimetype.startsWith('application/pdf')) {
            return cb(new Error('only image files are allowed!'), false)
        }
        cb(null, true)
    }
});

const uploadFileSupabase = async (supabase, file, userId, oldFilename) => {
    try {
        // delete old pdf if exist
        if (oldFilename) {
            const pdfName = oldFilename.split('https://vbbtuvpmjvspxbqeupkm.supabase.co/storage/v1/object/public/portfolio_bucket/')[1]
            const { data, error } = await supabase.storage
                .from('portfolio_bucket')
                .remove([pdfName.trim()]);
            if (error) {
                throw Error({ message: 'Failed to delete', error: error })
            }
        }

        if (file) {
            // Generate unique name
            const sanitizedName = file.originalname
                .replace(/\s+/g, '-')           // Spaces to dashes
                .replace(/[^a-zA-Z0-9-_.]/g, '') // Remove special chars
                .toLowerCase();                  // Make lowercase
            const fileName = `user-${userId}/${Date.now()}-${sanitizedName}`;
            const bucketName = 'portfolio_bucket';

            const { data, error } = await supabase.storage
                .from(bucketName)
                .upload(fileName, file.buffer, {
                    contentType: file.mimetype,
                    cacheControl: '3600',
                    upsert: false
                });

            if (error) {
                throw error;
            }

            const { data: urlData } = await supabase.storage
                .from(bucketName)
                .getPublicUrl(fileName);

            return urlData.publicUrl;
        }

        return ''

    } catch (error) {
        throw error
    }
}

module.exports = {
    upload,
    uploadFileSupabase
};