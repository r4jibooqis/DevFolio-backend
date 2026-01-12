const multer = require('multer')

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('only image files are allowed!'), false)
        }
        cb(null, true)
    }
});

const uploadImageSB = async (supabase, imageFile, userId, oldFilename) => {
    try {
        // Generate unique filename
        const fileName = `user-${userId}/${Date.now()}-${imageFile.originalname}`;
        const bucketName = 'portfolio_bucket';
        if (oldFilename) {
            const imageName = oldFilename.split('https://vbbtuvpmjvspxbqeupkm.supabase.co/storage/v1/object/public/portfolio_bucket/')[1]
            await supabase.storage
                .from('portfolio_bucket')
                .remove([imageName]);
        }

        const { data, error } = await supabase.storage
            .from(bucketName)
            .upload(fileName, imageFile.buffer, {
                contentType: imageFile.mimetype,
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

    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: error.message });
    }
}


module.exports = {
    upload,
    uploadImageSB
};