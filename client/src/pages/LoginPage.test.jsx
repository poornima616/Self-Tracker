import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import LoginPage from './LoginPage'

const { loginMock } = vi.hoisted(() => ({ loginMock: vi.fn() }))

vi.mock('../context/authContext', () => ({
  useAuth: () => ({ user: null, login: loginMock }),
}))

describe('LoginPage', () => {
  beforeEach(() => loginMock.mockResolvedValue(undefined))

  test('submits the entered email and password to the auth context', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText('Email'), 'hero@example.test')
    await user.type(screen.getByLabelText('Password'), 'TestPass123!')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(loginMock).toHaveBeenCalledWith({
      email: 'hero@example.test',
      password: 'TestPass123!',
    })
  })
})
