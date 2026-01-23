import sharp from 'sharp'
import path from 'path'

const SVG_PATH = 'packages/extension/public/logo.svg'
const ICONS_DIR = 'packages/extension/public/icons'
const SIZES = [16, 48, 128]

async function generateIcons() {
    console.log('🖼️  Generating icons from SVG...')

    for (const size of SIZES) {
        const dest = path.join(ICONS_DIR, `icon${size}.png`)
        await sharp(SVG_PATH).resize(size, size).png().toFile(dest)
        console.log(`✅ Generated ${dest}`)
    }
}

generateIcons().catch(console.error)
