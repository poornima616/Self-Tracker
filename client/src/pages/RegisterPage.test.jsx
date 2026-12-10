import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import RegisterPage from './RegisterPage'

const { registerMock } = vi.hoisted(() => ({ registerMock: vi.fn() }))

vi.mock('../context/authContext', () => ({
  useAuth: () => ({ user: null, register: registerMock }),
}))

beforeEach(() => registerMock.mockResolvedValue(undefined))

test('submits the registration fields to the auth context', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  )

  await user.type(screen.getByLabelText('Username'), 'newhero')
  await user.type(screen.getByLabelText('Email'), 'newhero@example.test')
  await user.type(screen.getByLabelText('Password'), 'TestPass123!')
  await user.type(screen.getByLabelText('Confirm password'), 'TestPass123!')
  await user.click(screen.getByRole('button', { name: 'Create account' }))

  expect(registerMock).toHaveBeenCalledWith({
    username: 'newhero',
    email: 'newhero@example.test',
    password: 'TestPass123!',
    confirmPassword: 'TestPass123!',
  })
})
