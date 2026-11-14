import { describe, expect, it } from 'vitest'
import { cn } from './index'

describe('cn', () => {
  it('joins class names and drops falsy values', () => {
    expect(cn('a', false, undefined, 'b')).toBe('a b')
  })

  it('lets later Tailwind classes win conflicts', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
  })
})
