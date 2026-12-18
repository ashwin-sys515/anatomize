import { describe, expect, it } from 'vitest'
import { getCountryCallingCode } from 'libphonenumber-js'
import { phoneCountries, toInternationalPhoneNumber } from './phone-countries'

describe('phone country selection', () => {
  it('includes the United States and India calling codes', () => {
    expect(getCountryCallingCode('US')).toBe('1')
    expect(getCountryCallingCode('IN')).toBe('91')
    expect(phoneCountries.some(country => country.country === 'US')).toBe(true)
    expect(phoneCountries.some(country => country.country === 'IN')).toBe(true)
  })

  it('formats valid national numbers using the selected country', () => {
    expect(toInternationalPhoneNumber('415 555 2671', 'US')).toBe('+14155552671')
    expect(toInternationalPhoneNumber('98765 43210', 'IN')).toBe('+919876543210')
  })

  it('rejects invalid numbers and numbers with a manually entered country code', () => {
    expect(toInternationalPhoneNumber('123', 'US')).toBeNull()
    expect(toInternationalPhoneNumber('+1 415 555 2671', 'US')).toBeNull()
  })
})
