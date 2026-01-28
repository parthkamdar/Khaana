const fs = require('fs')
const { createCanvas } = require('canvas')

function generateIcon(size, outputPath) {
    const canvas = createCanvas(size, size)
    const ctx = canvas.getContext('2d')

    // Purple background
    ctx.fillStyle = '#7C3AED'
    ctx.fillRect(0, 0, size, size)

    // White "K" letter
    ctx.fillStyle = '#FFFFFF'
    ctx.font = `bold ${size * 0.5}px Arial`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('K', size / 2, size / 2)

    const buffer = canvas.toBuffer('image/png')
    fs.writeFileSync(outputPath, buffer)
    console.log(`Generated: ${outputPath}`)
}

// Ensure directory exists
if (!fs.existsSync('public/icons')) {
    fs.mkdirSync('public/icons', { recursive: true })
}

generateIcon(192, 'public/icons/icon-192.png')
generateIcon(512, 'public/icons/icon-512.png')
generateIcon(180, 'public/icons/apple-touch-icon.png')
