import {
  Cairo,
  Inter,
  Lato,
  Lora,
  Manrope,
  Merriweather,
  Montserrat,
  Open_Sans,
  Oswald,
  Playfair_Display,
  Poppins,
  Raleway,
  Roboto,
  Space_Grotesk,
} from 'next/font/google'

/**
 * The fonts someone can choose in the admin portal (their names are in textStyles.ts). Next downloads them when the
 * site is built and serves them from our own server, so visitors never contact Google.
 */

// The original design: sent with every page.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk', display: 'swap' })

// The other choices: a visitor's browser downloads one only when a page uses it.
const poppins = Poppins({ weight: ['400', '500', '600', '700'], subsets: ['latin'], variable: '--font-poppins', display: 'swap', preload: false })
const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat', display: 'swap', preload: false })
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap', preload: false })
const raleway = Raleway({ subsets: ['latin'], variable: '--font-raleway', display: 'swap', preload: false })
const roboto = Roboto({ subsets: ['latin'], variable: '--font-roboto', display: 'swap', preload: false })
const openSans = Open_Sans({ subsets: ['latin'], variable: '--font-open-sans', display: 'swap', preload: false })
const lato = Lato({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-lato', display: 'swap', preload: false })
const oswald = Oswald({ subsets: ['latin'], variable: '--font-oswald', display: 'swap', preload: false })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap', preload: false })
const merriweather = Merriweather({ subsets: ['latin'], variable: '--font-merriweather', display: 'swap', preload: false })
const lora = Lora({ subsets: ['latin'], variable: '--font-lora', display: 'swap', preload: false })
const cairo = Cairo({ subsets: ['latin', 'arabic'], variable: '--font-cairo', display: 'swap', preload: false })

/** Class names that make every font above available by its CSS variable. */
export const fontVariables = [inter, grotesk, poppins, montserrat, manrope, raleway, roboto, openSans, lato, oswald, playfair, merriweather, lora, cairo]
  .map((font) => font.variable)
  .join(' ')
