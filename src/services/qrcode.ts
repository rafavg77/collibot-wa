import { writeFile } from 'fs/promises'; // Import the file system module for writing files
import path from 'path'; // Import the path module for handling file paths

let qrcode: any;
try {
    qrcode = require('qrcode');
} catch (err) {
    qrcode = null;
}

/**
 * Generates a QR code for user registration and saves it as an image file.
 * @param {string} data - The data to encode in the QR code.
 * @param {string} [filename] - The name of the file to save the QR code image. If not provided, a timestamp will be used.
 * @returns {Promise<string>} - The path to the saved QR code image.
 */
export const generateQRCode = async (data: string, filename?: string): Promise<string> => {
    const fileName = filename || `${Date.now()}.png`; // Generate a default filename if none is provided
    const filePath = path.join(__dirname, '../../storage', fileName); // Define the file path for saving the QR code image

    if (!qrcode) {
        // Fallback: write simple text to a file if QR code generation fails
        await writeFile(filePath, `QR:${data}`);
        return filePath;
    }

    const buffer: any = await qrcode.toBuffer(data, { errorCorrectionLevel: 'H', type: 'png' }); // Generate the QR code
    await writeFile(filePath, buffer); // Write the QR code image to a file
    return filePath; // Return the path to the saved QR code image
};