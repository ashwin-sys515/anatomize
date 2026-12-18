import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js'

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

export const phoneCountries = getCountries()
  .map(country => ({
    country,
    name: regionNames.of(country) ?? country,
    callingCode: getCountryCallingCode(country),
  }))
  .sort((first, second) => first.name.localeCompare(second.name))

export function toInternationalPhoneNumber(
  nationalNumber: string,
  country: CountryCode,
): string | null {
  const trimmedNumber = nationalNumber.trim()
  if (!trimmedNumber || trimmedNumber.startsWith('+') || trimmedNumber.startsWith('00')) {
    return null
  }

  const parsedNumber = parsePhoneNumberFromString(trimmedNumber, country)
  return parsedNumber?.isValid() ? parsedNumber.number : null
}
