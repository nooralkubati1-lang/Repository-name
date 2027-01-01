import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from '../App.jsx'

const unsubscribe = vi.fn()

vi.mock('../supabaseClient.js', () => ({
  supabase: {
    auth: {
      onAuthStateChange: vi.fn((callback) => {
        callback('SIGNED_OUT', null)
        return { data: { subscription: { unsubscribe } } }
      }),
    },
    from: vi.fn(),
  },
}))

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.removeAttribute('data-jewelry-theme')
  document.documentElement.lang = ''
  document.documentElement.dir = ''
  unsubscribe.mockClear()
})

describe('App language integration', () => {
  it('switches the interface language and updates document language and direction', async () => {
    render(<App />)

    expect(await screen.findByText('سجّلي الدخول لعرض مجوهراتك وإدارتها.')).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('lang', 'ar')
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')

    fireEvent.click(screen.getByRole('button', { name: 'English' }))

    await waitFor(() => {
      expect(screen.getByText('Sign in to view and manage your jewelry.')).toBeInTheDocument()
      expect(document.documentElement).toHaveAttribute('lang', 'en')
      expect(document.documentElement).toHaveAttribute('dir', 'ltr')
    })
  })
})
